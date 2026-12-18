import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { DriveQueueItem, DriveSyncStatus } from "@/types/secretRoom";
import { decryptMediaBuffer } from "@/lib/crypto/e2ee";
import {
  getDriveClient,
  isDriveConfigured,
  getParentFolderId,
  initializeDriveFolderStructure,
  uploadStreamToDrive,
  uploadLocalFileToDrive,
  saveLocalArchiveBackup,
  getDriveAuthType,
} from "./googleDriveService";

const DATA_DIR = path.join(process.cwd(), ".secret-room-db");
const QUEUE_FILE = path.join(DATA_DIR, "drive-queue.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

let inMemoryQueue: DriveQueueItem[] = [];

// Global singleton state to prevent duplicate intervals and concurrent worker race conditions across Next.js dev reloads
interface GlobalArchiveQueueStore {
  backgroundInterval?: NodeJS.Timeout | null;
  isProcessing?: boolean;
  lastSyncedTimestamp?: number;
  lastError?: string;
}

const globalArchiveStore = globalThis as unknown as GlobalArchiveQueueStore;
globalArchiveStore.backgroundInterval ??= null;
globalArchiveStore.isProcessing ??= false;
globalArchiveStore.lastSyncedTimestamp ??= 0;

/**
 * Starts durable background retry loop executing every 10 seconds.
 * Retries network failures, temporary auth failures, rate limits without user intervention.
 */
export function startBackgroundRetryWorker(): void {
  if (globalArchiveStore.backgroundInterval) return;
  globalArchiveStore.backgroundInterval = setInterval(() => {
    processArchiveQueue().catch(() => {});
  }, 10000);
}

// Initialize worker on load
if (typeof window === "undefined") {
  startBackgroundRetryWorker();
}

function loadQueue(): DriveQueueItem[] {
  try {
    if (fs.existsSync(QUEUE_FILE)) {
      const data = fs.readFileSync(QUEUE_FILE, "utf-8");
      inMemoryQueue = JSON.parse(data);
      return inMemoryQueue;
    }
  } catch (err) {
    console.error("Failed to read drive queue file:", err);
  }
  return inMemoryQueue;
}

function persistQueue() {
  try {
    fs.writeFileSync(QUEUE_FILE, JSON.stringify(inMemoryQueue, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write drive queue file:", err);
  }
}

export function enqueueArchiveItem(
  item: Omit<DriveQueueItem, "id" | "status" | "attempts" | "createdTimestamp">
): DriveQueueItem {
  loadQueue();

  const newItem: DriveQueueItem = {
    ...item,
    id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    status: "Pending",
    attempts: 0,
    createdTimestamp: Date.now(),
  };

  inMemoryQueue.push(newItem);
  persistQueue();

  // Save local mirror immediately for zero data loss
  saveLocalArchiveBackup(newItem);

  // Trigger processing asynchronously
  setTimeout(() => {
    processArchiveQueue().catch(() => {});
  }, 100);

  return newItem;
}

export async function processArchiveQueue(): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  if (globalArchiveStore.isProcessing) {
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  globalArchiveStore.isProcessing = true;
  loadQueue();

  const drive = getDriveClient();
  const configured = isDriveConfigured();

  if (!drive || !configured) {
    globalArchiveStore.isProcessing = false;
    globalArchiveStore.lastError = "Google Drive not configured or missing GOOGLE_DRIVE_PARENT_FOLDER_ID.";
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  let folderMap;
  try {
    folderMap = await initializeDriveFolderStructure();
  } catch (err: unknown) {
    globalArchiveStore.lastError = (err as Error)?.message || "Failed to initialize Drive folders";
    globalArchiveStore.isProcessing = false;
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  let succeeded = 0;
  let failed = 0;
  let processed = 0;

  const pendingItems = inMemoryQueue.filter(
    (item) => item.status === "Pending" || item.status === "Retry required"
  );

  for (const item of pendingItems) {
    processed++;
    item.attempts += 1;
    item.lastAttempt = Date.now();

    try {
      // 1. Deduplication: Check if content with identical sha256Hash was already archived
      if (item.sha256Hash) {
        const existingSaved = inMemoryQueue.find(
          (other) =>
            other.id !== item.id &&
            other.sha256Hash === item.sha256Hash &&
            other.status === "Saved" &&
            other.driveFileId
        );
        if (existingSaved && existingSaved.driveFileId) {
          item.status = "Saved";
          item.driveFileId = existingSaved.driveFileId;
          item.error = undefined;
          succeeded++;
          continue;
        }
      }

      let targetFolderId: string | undefined;

      switch (item.category) {
        case "Chat":
          targetFolderId = folderMap.chatId;
          break;
        case "Media":
          targetFolderId = item.subFolder === "Videos" ? folderMap.videosId : folderMap.photosId;
          break;
        case "Voice":
          targetFolderId = folderMap.voiceId;
          break;
        case "Games":
          targetFolderId = folderMap.gamesId;
          break;
        case "Truth-And-Dare":
          targetFolderId = folderMap.truthDareId;
          break;
        case "Points":
          targetFolderId = folderMap.pointsId;
          break;
        case "Session-Reports":
          targetFolderId = folderMap.sessionReportsId;
          break;
      }

      if (!targetFolderId) {
        targetFolderId = folderMap.rootId;
      }

      if (!targetFolderId) {
        throw new Error(`Target folder ID not found for category ${item.category}`);
      }

      let fileId = "";

      if (item.filePath && fs.existsSync(item.filePath)) {
        if (item.payload?.isEncrypted && typeof item.payload?.encryptionIv === "string") {
          try {
            const encryptedBuffer = fs.readFileSync(item.filePath);
            const decryptedBuffer = await decryptMediaBuffer(
              encryptedBuffer,
              item.payload.encryptionIv
            );
            const cleanFilename = item.filename.replace(/-enc-/, "-").replace(/^enc-/, "");
            const stream = Readable.from(Buffer.from(decryptedBuffer));
            fileId = await uploadStreamToDrive(
              targetFolderId,
              cleanFilename,
              item.mimeType || "application/octet-stream",
              stream,
              item.driveFileId
            );
          } catch (decErr) {
            console.warn(`[Drive Archive] Could not decrypt ${item.filename}, uploading original bytes:`, decErr);
            fileId = await uploadLocalFileToDrive(
              targetFolderId,
              item.filename,
              item.mimeType,
              item.filePath
            );
          }
        } else {
          fileId = await uploadLocalFileToDrive(
            targetFolderId,
            item.filename,
            item.mimeType,
            item.filePath
          );
        }
      } else if (item.payload) {
        // If local accumulated archive file exists (e.g. .jsonl log), stream the full file to keep Drive in sync
        const localArchiveFile = path.join(DATA_DIR, "drive-archives", item.category, item.filename);
        let stream: Readable;
        if (fs.existsSync(localArchiveFile)) {
          stream = fs.createReadStream(localArchiveFile);
        } else {
          stream = Readable.from(JSON.stringify(item.payload, null, 2));
        }
        fileId = await uploadStreamToDrive(
          targetFolderId,
          item.filename,
          item.mimeType,
          stream
        );
      }

      item.status = "Saved";
      item.driveFileId = fileId;
      item.error = undefined;
      succeeded++;
      globalArchiveStore.lastSyncedTimestamp = Date.now();
    } catch (err: unknown) {
      failed++;
      const errorMessage = (err as Error)?.message || "Drive upload failed";
      item.error = errorMessage;
      globalArchiveStore.lastError = errorMessage;

      if (item.attempts >= 5) {
        item.status = "Failed";
      } else {
        item.status = "Retry required";
      }
    }
  }

  persistQueue();
  globalArchiveStore.isProcessing = false;
  return { processed, succeeded, failed };
}

export function getDriveSyncStatus(): DriveSyncStatus {
  loadQueue();
  const configured = isDriveConfigured();
  const pendingCount = inMemoryQueue.filter(
    (i) => i.status === "Pending" || i.status === "Retry required"
  ).length;
  const savedCount = inMemoryQueue.filter((i) => i.status === "Saved").length;
  const failedCount = inMemoryQueue.filter((i) => i.status === "Failed").length;

  let activeStatus: "idle" | "syncing" | "saved" | "error" = "idle";
  if (globalArchiveStore.isProcessing) activeStatus = "syncing";
  else if (failedCount > 0) activeStatus = "error";
  else if (pendingCount === 0 && savedCount > 0) activeStatus = "saved";

  return {
    isConfigured: configured,
    authType: getDriveAuthType(),
    parentFolderId: getParentFolderId() || undefined,
    pendingCount,
    savedCount,
    failedCount,
    lastSyncedTimestamp: globalArchiveStore.lastSyncedTimestamp || undefined,
    activeStatus,
    lastError: globalArchiveStore.lastError,
  };
}

export function retryAllFailedItems(): number {
  loadQueue();
  let count = 0;
  for (const item of inMemoryQueue) {
    if (item.status === "Failed") {
      item.status = "Pending";
      item.attempts = 0;
      delete item.error;
      count++;
    }
  }
  if (count > 0) {
    persistQueue();
    setTimeout(() => {
      processArchiveQueue().catch(() => {});
    }, 100);
  }
  return count;
}

