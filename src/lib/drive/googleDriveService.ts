import { google, drive_v3 } from "googleapis";
import type { Credentials } from "google-auth-library";
import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { DriveQueueItem } from "@/types/secretRoom";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", ".secret-room-db")
  : path.join(process.cwd(), ".secret-room-db");
const ARCHIVE_DIR = path.join(DATA_DIR, "drive-archives");
const FOLDER_CACHE_FILE = path.join(DATA_DIR, "drive-folders.json");
const TOKEN_FILE = path.join(DATA_DIR, "drive-tokens.json");

try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ARCHIVE_DIR)) fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
} catch {
  // Ignore on read-only serverless filesystems
}

export type StoredTokens = Credentials;

export function getStoredTokens(): StoredTokens | null {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      return JSON.parse(fs.readFileSync(TOKEN_FILE, "utf-8"));
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveStoredTokens(tokens: StoredTokens): void {
  try {
    const existing = getStoredTokens() || {};
    const merged = { ...existing, ...tokens };
    fs.writeFileSync(TOKEN_FILE, JSON.stringify(merged, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save drive tokens:", err);
  }
}

export interface FolderStructureMap {
  rootId?: string;
  chatId?: string;
  mediaId?: string;
  photosId?: string;
  videosId?: string;
  voiceId?: string;
  gamesId?: string;
  truthDareId?: string;
  pointsId?: string;
  sessionReportsId?: string;
}

let cachedFolderMap: FolderStructureMap | null = null;

function loadCachedFolderMap(): FolderStructureMap {
  if (cachedFolderMap) return cachedFolderMap;
  try {
    if (fs.existsSync(FOLDER_CACHE_FILE)) {
      cachedFolderMap = JSON.parse(fs.readFileSync(FOLDER_CACHE_FILE, "utf-8"));
      return cachedFolderMap || {};
    }
  } catch {
    // ignore
  }
  return {};
}

function saveCachedFolderMap(map: FolderStructureMap) {
  cachedFolderMap = map;
  try {
    fs.writeFileSync(FOLDER_CACHE_FILE, JSON.stringify(map, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export function getDriveClient(): drive_v3.Drive | null {
  const defaultServiceAccountFile = path.join(process.cwd(), "service-account.json");
  const serviceAccountKey =
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY ||
    (fs.existsSync(defaultServiceAccountFile) ? defaultServiceAccountFile : undefined);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const storedTokens = getStoredTokens();
  const effectiveRefreshToken = process.env.GOOGLE_REFRESH_TOKEN || storedTokens?.refresh_token;

  try {
    // 1. PRIORITIZE OAuth2: User's personal Google Drive account has full 15GB+ storage quota
    if (clientId && clientSecret && (effectiveRefreshToken || storedTokens?.access_token)) {
      const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
      if (effectiveRefreshToken) {
        oauth2Client.setCredentials({
          refresh_token: effectiveRefreshToken,
          access_token: storedTokens?.access_token,
        });
      } else {
        oauth2Client.setCredentials(storedTokens || {});
      }
      return google.drive({ version: "v3", auth: oauth2Client });
    }

    // 2. Service Account (for Google Workspace shared drives)
    if (serviceAccountKey) {
      let credentials: Record<string, unknown>;
      try {
        credentials = JSON.parse(serviceAccountKey);
      } catch {
        if (fs.existsSync(serviceAccountKey)) {
          credentials = JSON.parse(fs.readFileSync(serviceAccountKey, "utf-8"));
        } else {
          return null;
        }
      }
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/drive.file", "https://www.googleapis.com/auth/drive"],
      });
      return google.drive({ version: "v3", auth });
    }

    if (process.env.GOOGLE_DRIVE_API_KEY) {
      return google.drive({ version: "v3", auth: process.env.GOOGLE_DRIVE_API_KEY });
    }
  } catch (err) {
    console.error("Failed to initialize Google Drive client:", err);
    return null;
  }

  return null;
}

export function getDriveAuthType(): "service_account" | "oauth2" | "oauth2_pending" | "api_key" | "none" {
  const storedTokens = getStoredTokens();
  const effectiveRefreshToken = process.env.GOOGLE_REFRESH_TOKEN || storedTokens?.refresh_token;
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    if (effectiveRefreshToken || storedTokens?.access_token) return "oauth2";
  }
  const defaultServiceAccountFile = path.join(process.cwd(), "service-account.json");
  if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY || fs.existsSync(defaultServiceAccountFile)) return "service_account";
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    return "oauth2_pending";
  }
  if (process.env.GOOGLE_DRIVE_API_KEY) return "api_key";
  return "none";
}

export function isDriveConfigured(): boolean {
  const defaultServiceAccountFile = path.join(process.cwd(), "service-account.json");
  const hasServiceAccount = Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY || fs.existsSync(defaultServiceAccountFile)
  );
  const storedTokens = getStoredTokens();
  const effectiveRefreshToken = process.env.GOOGLE_REFRESH_TOKEN || storedTokens?.refresh_token;
  const hasOAuth = Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    (effectiveRefreshToken || storedTokens?.access_token)
  );

  return hasServiceAccount || hasOAuth;
}

export function getParentFolderId(): string {
  return process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID || "root";
}

/**
 * Ensures a child folder exists under a given parent folder in Google Drive.
 */
async function getOrCreateFolder(
  drive: drive_v3.Drive,
  folderName: string,
  parentFolderId?: string
): Promise<string> {
  const queryParts = [
    `name = '${folderName}'`,
    "mimeType = 'application/vnd.google-apps.folder'",
    "trashed = false",
  ];
  if (parentFolderId && parentFolderId !== "root") {
    queryParts.push(`'${parentFolderId}' in parents`);
  } else if (parentFolderId === "root") {
    queryParts.push(`'root' in parents`);
  }

  const listRes = await drive.files.list({
    q: queryParts.join(" and "),
    fields: "files(id, name)",
    spaces: "drive",
  });

  if (listRes.data.files && listRes.data.files.length > 0) {
    return listRes.data.files[0].id!;
  }

  const createRes = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
      parents: parentFolderId ? [parentFolderId] : undefined,
    },
    fields: "id",
  });

  return createRes.data.id!;
}

/**
 * Initializes the full required Google Drive folder hierarchy:
 * Secret-Room-Data/
 *   Chat/
 *   Media/
 *     Photos/
 *     Videos/
 *   Voice/
 *   Games/
 *   Truth-And-Dare/
 *   Points/
 *   Session-Reports/
 */
// Global singleton promise to prevent concurrent duplicate folder creation during worker initialization
interface GlobalDriveServiceStore {
  folderInitPromise?: Promise<FolderStructureMap> | null;
}

const globalDriveServiceStore = globalThis as unknown as GlobalDriveServiceStore;

export async function initializeDriveFolderStructure(): Promise<FolderStructureMap> {
  const drive = getDriveClient();
  const parentFolderId = getParentFolderId();

  if (!drive || !parentFolderId) {
    return loadCachedFolderMap();
  }

  const map = loadCachedFolderMap();
  // Fast path: If all 9 folders are already known and verified in cache, return immediately!
  if (
    map.rootId &&
    map.chatId &&
    map.mediaId &&
    map.photosId &&
    map.videosId &&
    map.voiceId &&
    map.gamesId &&
    map.truthDareId &&
    map.pointsId &&
    map.sessionReportsId
  ) {
    return map;
  }

  // Mutex Singleton Lock: Prevent duplicate folder creation race condition across parallel workers
  if (globalDriveServiceStore.folderInitPromise) {
    return globalDriveServiceStore.folderInitPromise;
  }

  globalDriveServiceStore.folderInitPromise = (async () => {
    try {
      if (!map.rootId) {
        map.rootId = await getOrCreateFolder(drive, "Secret-Room-Data", parentFolderId);
      }

      if (!map.chatId) map.chatId = await getOrCreateFolder(drive, "Chat", map.rootId);
      if (!map.mediaId) map.mediaId = await getOrCreateFolder(drive, "Media", map.rootId);
      if (map.mediaId) {
        if (!map.photosId) map.photosId = await getOrCreateFolder(drive, "Photos", map.mediaId);
        if (!map.videosId) map.videosId = await getOrCreateFolder(drive, "Videos", map.mediaId);
      }
      if (!map.voiceId) map.voiceId = await getOrCreateFolder(drive, "Voice", map.rootId);
      if (!map.gamesId) map.gamesId = await getOrCreateFolder(drive, "Games", map.rootId);
      if (!map.truthDareId) map.truthDareId = await getOrCreateFolder(drive, "Truth-And-Dare", map.rootId);
      if (!map.pointsId) map.pointsId = await getOrCreateFolder(drive, "Points", map.rootId);
      if (!map.sessionReportsId) map.sessionReportsId = await getOrCreateFolder(drive, "Session-Reports", map.rootId);

      saveCachedFolderMap(map);
      return map;
    } catch (err) {
      console.error("Error creating Google Drive folders:", err);
      return map;
    } finally {
      globalDriveServiceStore.folderInitPromise = null;
    }
  })();

  return globalDriveServiceStore.folderInitPromise;
}

/**
 * Uploads or updates a text or JSON/JSONL stream to Google Drive.
 * Checks for existing file with the same name in the target folder;
 * updates it if found to prevent duplicate .jsonl files in Google Drive!
 */
export async function uploadStreamToDrive(
  folderId: string,
  filename: string,
  mimeType: string,
  contentStream: Readable,
  existingFileId?: string
): Promise<string> {
  const drive = getDriveClient();
  if (!drive) throw new Error("Google Drive client not configured.");

  // 1. If explicit existingFileId is provided, update it directly
  if (existingFileId) {
    try {
      const updateRes = await drive.files.update({
        fileId: existingFileId,
        requestBody: { name: filename },
        media: {
          mimeType,
          body: contentStream,
        },
        fields: "id, name, size, webViewLink",
      });
      return updateRes.data.id || existingFileId;
    } catch (directUpdateErr) {
      console.warn("Could not update file by explicit fileId, falling back to name search:", directUpdateErr);
    }
  }

  // 2. Check if file already exists in target folder (matching either clean name or enc- legacy name)
  try {
    const encVariant = filename.includes("-enc-")
      ? filename
      : filename.replace(/^(.*?)(\d+)-(.*)$/, "$1$2-enc-$3");

    const queryParts = [
      `'${folderId}' in parents`,
      "trashed = false",
      `(name = '${filename}' or name = '${encVariant}')`,
    ];

    const existingRes = await drive.files.list({
      q: queryParts.join(" and "),
      fields: "files(id, name)",
      spaces: "drive",
    });

    if (existingRes.data.files && existingRes.data.files.length > 0) {
      const targetFileId = existingRes.data.files[0].id!;
      const updateRes = await drive.files.update({
        fileId: targetFileId,
        requestBody: { name: filename },
        media: {
          mimeType,
          body: contentStream,
        },
        fields: "id, name, size, webViewLink",
      });
      return updateRes.data.id || targetFileId;
    }
  } catch (checkErr) {
    console.warn("Could not check existing file in Drive, proceeding with create:", checkErr);
  }

  const response = await drive.files.create({
    requestBody: {
      name: filename,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: contentStream,
    },
    fields: "id, name, size, webViewLink",
  });

  return response.data.id || "";
}

/**
 * Uploads a local binary media file (image, video, voice note) to Drive.
 * Checks for existing file with the same name to prevent duplicates.
 */
export async function uploadLocalFileToDrive(
  folderId: string,
  filename: string,
  mimeType: string,
  filePath: string
): Promise<string> {
  const drive = getDriveClient();
  if (!drive) throw new Error("Google Drive client not configured.");
  if (!fs.existsSync(filePath)) throw new Error(`Local file not found: ${filePath}`);

  const fileStream = fs.createReadStream(filePath);

  // Check if file with exact name already exists in target folder
  try {
    const existingRes = await drive.files.list({
      q: `'${folderId}' in parents and name = '${filename}' and trashed = false`,
      fields: "files(id, name)",
      spaces: "drive",
    });

    if (existingRes.data.files && existingRes.data.files.length > 0) {
      const existingFileId = existingRes.data.files[0].id!;
      const updateRes = await drive.files.update({
        fileId: existingFileId,
        media: {
          mimeType,
          body: fileStream,
        },
        fields: "id",
      });
      return updateRes.data.id || existingFileId;
    }
  } catch (checkErr) {
    console.warn("Could not check existing media file in Drive, proceeding with create:", checkErr);
  }

  const res = await drive.files.create({
    requestBody: {
      name: filename,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: fileStream,
    },
    fields: "id",
  });

  return res.data.id || "";
}

/**
 * Saves a local fallback copy in .secret-room-db/drive-archives/
 * so data is NEVER lost even if Google Drive is offline or unconfigured.
 */
export function saveLocalArchiveBackup(item: DriveQueueItem): string {
  const categoryDir = path.join(ARCHIVE_DIR, item.category);
  try {
    if (!fs.existsSync(categoryDir)) fs.mkdirSync(categoryDir, { recursive: true });
  } catch {
    return path.join(categoryDir, item.filename);
  }

  const targetPath = path.join(categoryDir, item.filename);

  if (item.filePath && fs.existsSync(item.filePath)) {
    try {
      fs.copyFileSync(item.filePath, targetPath);
    } catch {
      // ignore
    }
  } else if (item.payload) {
    const jsonlLine = JSON.stringify(item.payload) + "\n";
    fs.appendFileSync(targetPath, jsonlLine, "utf-8");
  }

  return targetPath;
}
