import fs from "fs";
import path from "path";
import crypto from "crypto";
import { RoomInvitation, InvitationStatus, CustomRoomMetadata } from "@/types/secretRoom";
import { getOrCreateRoom, broadcastRoomState, dispatchRoomAction } from "@/lib/multiplayer/roomStore";
import { TANVIR_UID, SUBHANA_UID } from "@/lib/room/serverAuth";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { consumeInvitationDistributedTransaction } from "@/lib/room/distributedInvitationTransaction";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", ".secret-room-db")
  : path.join(process.cwd(), ".secret-room-db");
const INVITATIONS_FILE = path.join(DATA_DIR, "invitations.json");

try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch {
  // Ignore on read-only serverless filesystems
}

// Server HMAC Secret (never exposed to client)
const HMAC_SECRET = process.env.INVITATION_SECRET || "subhana_sanctuary_invitation_secret_2026_forever";
const INVITATION_EXPIRATION_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

// Unambiguous Alphanumeric Charset (no 0, O, 1, I)
const CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

interface GlobalInvitationStore {
  invitationsMap?: Map<string, RoomInvitation>;
  codeHashMap?: Map<string, string>; // codeHash -> invitationId
  ipFailedAttempts?: Map<string, { count: number; firstAttempt: number }>;
  activeCodeLocks?: Set<string>;
  activeHostPlaintextCodes?: Map<string, { code: string; expiresAt: number; hostUid: string }>;
}

const globalStore = globalThis as unknown as GlobalInvitationStore;
const invitationsMap = (globalStore.invitationsMap ??= new Map<string, RoomInvitation>());
const codeHashMap = (globalStore.codeHashMap ??= new Map<string, string>());
const ipFailedAttempts = (globalStore.ipFailedAttempts ??= new Map<string, { count: number; firstAttempt: number }>());
const activeCodeLocks = (globalStore.activeCodeLocks ??= new Set<string>());
const activeHostPlaintextCodes = (globalStore.activeHostPlaintextCodes ??= new Map<string, { code: string; expiresAt: number; hostUid: string }>());

/**
 * Persist all invitations to disk
 */
function persistInvitationsToDisk(): void {
  try {
    const list = Array.from(invitationsMap.values());
    fs.writeFileSync(INVITATIONS_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist invitations to disk:", err);
  }
}

/**
 * Load invitations from disk on startup
 */
function loadInvitationsFromDisk(): void {
  try {
    if (fs.existsSync(INVITATIONS_FILE)) {
      const content = fs.readFileSync(INVITATIONS_FILE, "utf-8");
      const list = JSON.parse(content) as RoomInvitation[];
      for (const inv of list) {
        invitationsMap.set(inv.invitationId, inv);
        if (inv.status === "PENDING" && inv.expiresAt > Date.now()) {
          codeHashMap.set(inv.codeHash, inv.invitationId);
        }
      }
    }
  } catch (err) {
    console.warn("Could not load invitations from disk:", err);
  }
}

// Initial load
if (invitationsMap.size === 0) {
  loadInvitationsFromDisk();
}

/**
 * Cryptographically random code generator
 * Format: SR-XXXX-XXXX
 */
export function generateCryptographicCode(): string {
  const bytes = crypto.randomBytes(8);
  let raw = "";
  for (let i = 0; i < 8; i++) {
    raw += CHARSET[bytes[i] % CHARSET.length];
  }
  return `SR-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

/**
 * Normalize user-submitted code
 */
export function normalizeInvitationCode(rawCode: string): string {
  if (!rawCode) return "";
  // Strip whitespace, hyphens, and convert to uppercase
  const cleaned = rawCode.replace(/[\s\-_]/g, "").toUpperCase();
  // Strip "SR" prefix if present
  const core = cleaned.startsWith("SR") ? cleaned.slice(2) : cleaned;
  return core;
}

/**
 * Hash normalized code using HMAC-SHA256
 */
export function hashInvitationCode(normalizedCode: string): string {
  return crypto.createHmac("sha256", HMAC_SECRET).update(normalizedCode).digest("hex");
}

/**
 * Check IP rate limiting for invalid code submissions
 */
export function checkRateLimit(ipOrIdentifier: string): { allowed: boolean; remainingAttempts: number; retryAfterMs?: number } {
  const now = Date.now();
  const entry = ipFailedAttempts.get(ipOrIdentifier);

  if (!entry) {
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS };
  }

  if (now - entry.firstAttempt > LOCKOUT_WINDOW_MS) {
    ipFailedAttempts.delete(ipOrIdentifier);
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS };
  }

  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterMs = LOCKOUT_WINDOW_MS - (now - entry.firstAttempt);
    return { allowed: false, remainingAttempts: 0, retryAfterMs };
  }

  return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS - entry.count };
}

/**
 * Record a failed code submission attempt
 */
export function recordFailedAttempt(ipOrIdentifier: string): void {
  const now = Date.now();
  const entry = ipFailedAttempts.get(ipOrIdentifier);
  if (!entry || now - entry.firstAttempt > LOCKOUT_WINDOW_MS) {
    ipFailedAttempts.set(ipOrIdentifier, { count: 1, firstAttempt: now });
  } else {
    entry.count += 1;
  }
}

/**
 * Reset failed attempts on success
 */
export function resetFailedAttempts(ipOrIdentifier: string): void {
  ipFailedAttempts.delete(ipOrIdentifier);
}

/**
 * Phase 2 & 3: Tanvir creates a new private room invitation
 */
export function createRoomInvitation(
  hostUid: string,
  hostRole: "Tanvir" = "Tanvir"
): {
  success: boolean;
  invitationId: string;
  roomId: string;
  roomCode: string;
  code: string;
  expiresAt: number;
  status: InvitationStatus;
} {
  if (hostUid !== TANVIR_UID || hostRole !== "Tanvir") {
    throw new Error("Access denied. Only Tanvir is authorized to create private room invitations.");
  }
  const now = Date.now();

  // Revoke any previous pending invitation created by this host
  for (const inv of invitationsMap.values()) {
    if (inv.hostUid === hostUid && inv.status === "PENDING") {
      inv.status = "REVOKED";
      inv.revokedAt = now;
      codeHashMap.delete(inv.codeHash);
    }
  }

  const plaintextCode = generateCryptographicCode();
  const normalized = normalizeInvitationCode(plaintextCode);
  const codeHash = hashInvitationCode(normalized);

  const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const roomId = `room-${now}-${randomSuffix}`;
  const invitationId = `inv-${now}-${randomSuffix}`;
  const expiresAt = now + INVITATION_EXPIRATION_MS;

  // Initialize room in roomStore with hostUid
  const room = getOrCreateRoom(roomId, "SUBHANA-FOREVER");
  room.roomId = roomId;
  room.hostUid = hostUid;
  room.memberUids = [hostUid];
  room.status = "PENDING";
  room.invitationId = invitationId;

  const invitation: RoomInvitation = {
    invitationId,
    roomId,
    roomCode: roomId,
    hostUid,
    hostRole,
    expectedGuestRole: "Subhana",
    codeHash,
    codePrefix: plaintextCode.slice(0, 7),
    createdAt: now,
    expiresAt,
    consumedAt: null,
    status: "PENDING",
    failedAttempts: 0,
    revokedAt: null,
  };

  invitationsMap.set(invitationId, invitation);
  codeHashMap.set(codeHash, invitationId);
  activeHostPlaintextCodes.set(invitationId, {
    code: plaintextCode,
    expiresAt,
    hostUid,
  });
  persistInvitationsToDisk();

  // Persist to Cloud Firestore for distributed transaction authoritative access
  try {
    const db = getAdminFirestore();
    db.collection("invitations").doc(invitationId).set({
      invitationId,
      roomId,
      roomCode: roomId,
      hostUid,
      hostRole,
      expectedGuestRole: "Subhana",
      codeHash,
      codePrefix: plaintextCode.slice(0, 7),
      createdAt: now,
      expiresAt,
      consumedAt: null,
      status: "PENDING",
      failedAttempts: 0,
      revokedAt: null,
    }).catch((err) => console.warn("[Firestore Create Invite Notice]:", err?.message));

    db.collection("rooms").doc(roomId).set({
      roomId,
      roomCode: roomId,
      status: "PENDING",
      hostUid,
      memberUids: [hostUid],
      createdTimestamp: now,
    }).catch((err) => console.warn("[Firestore Create Room Notice]:", err?.message));
  } catch (dbErr) {
    console.warn("[Firestore Admin Init Notice]:", (dbErr as Error)?.message);
  }

  return {
    success: true,
    invitationId,
    roomId,
    roomCode: roomId,
    code: plaintextCode,
    expiresAt,
    status: "PENDING",
  };
}

/**
 * Retrieve invitation by ID
 */
export function getInvitation(invitationId: string): RoomInvitation | null {
  const inv = invitationsMap.get(invitationId);
  if (!inv) return null;

  // Check if expired
  if (inv.status === "PENDING" && Date.now() > inv.expiresAt) {
    inv.status = "EXPIRED";
    codeHashMap.delete(inv.codeHash);
    persistInvitationsToDisk();
  }

  return inv;
}

/**
 * Retrieve active pending invitation for a host
 */
export function getActiveInvitationForHost(hostUid: string): RoomInvitation | null {
  const now = Date.now();
  for (const inv of invitationsMap.values()) {
    if (inv.hostUid === hostUid) {
      if (inv.status === "PENDING") {
        if (now > inv.expiresAt) {
          inv.status = "EXPIRED";
          codeHashMap.delete(inv.codeHash);
          persistInvitationsToDisk();
        } else {
          return inv;
        }
      }
    }
  }
  return null;
}

/**
 * Retrieve invitation by roomId
 */
export function getInvitationByRoomId(roomId: string): RoomInvitation | null {
  for (const inv of invitationsMap.values()) {
    if (inv.roomId === roomId) {
      if (inv.status === "PENDING" && Date.now() > inv.expiresAt) {
        inv.status = "EXPIRED";
        codeHashMap.delete(inv.codeHash);
        persistInvitationsToDisk();
      }
      return inv;
    }
  }
  return null;
}

/**
 * Phase 4 & 5: Subhana verifies and atomically consumes invitation code to activate room
 * Uses Cloud Firestore runTransaction() as the single authoritative distributed gatekeeper.
 */
export async function verifyAndConsumeInvitation(
  rawCode: string,
  guestUid: string,
  guestRole: "Subhana" = "Subhana",
  clientIp = "127.0.0.1"
): Promise<{
  success: boolean;
  error?: string;
  code?: string;
  roomId?: string;
  roomCode?: string;
  hostUid?: string;
  guestUid?: string;
  status?: InvitationStatus;
}> {
  // 1. Check rate limit
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    const minutes = Math.ceil((rateLimit.retryAfterMs || 60000) / 60000);
    return {
      success: false,
      error: `Too many invalid attempts. Please take a breath and try again in ${minutes} minutes.`,
      code: "RATE_LIMITED",
    };
  }

  // 2. Validate guest identity strictly against Subhana's authorized role and UID
  if (guestRole !== "Subhana" || guestUid !== SUBHANA_UID) {
    return {
      success: false,
      error: "Access denied. Only Subhana is authorized to accept this invitation.",
      code: "UNAUTHORIZED_GUEST",
    };
  }

  if (!rawCode || typeof rawCode !== "string") {
    recordFailedAttempt(clientIp);
    return {
      success: false,
      error: "Please enter an invitation code.",
      code: "EMPTY_CODE",
    };
  }

  // 3. Normalize and hash code
  const normalized = normalizeInvitationCode(rawCode);
  if (normalized.length < 6) {
    recordFailedAttempt(clientIp);
    return {
      success: false,
      error: "Invalid invitation code format. Please check and try again.",
      code: "INVALID_FORMAT",
    };
  }

  const codeHash = hashInvitationCode(normalized);
  let invitationId = codeHashMap.get(codeHash);

  // If not in in-memory map, query Cloud Firestore
  if (!invitationId) {
    try {
      const db = getAdminFirestore();
      const snap = await db.collection("invitations").where("codeHash", "==", codeHash).limit(1).get();
      if (!snap.empty) {
        invitationId = snap.docs[0].id;
      }
    } catch {
      // ignore
    }
  }

  if (!invitationId) {
    // Scan invitations to provide specific helpful feedback
    for (const inv of invitationsMap.values()) {
      if (inv.codeHash === codeHash) {
        if (inv.status === "ACCEPTED") {
          return {
            success: false,
            error: "This invitation code has already been used.",
            code: "ALREADY_USED",
          };
        }
        if (inv.status === "EXPIRED" || Date.now() > inv.expiresAt) {
          inv.status = "EXPIRED";
          persistInvitationsToDisk();
          return {
            success: false,
            error: "This invitation code has expired. Please ask Tanvir to generate a fresh invitation.",
            code: "EXPIRED",
          };
        }
        if (inv.status === "REVOKED") {
          return {
            success: false,
            error: "This invitation code was revoked by host.",
            code: "REVOKED",
          };
        }
      }
    }

    recordFailedAttempt(clientIp);
    return {
      success: false,
      error: "Invalid invitation code. Please verify the code and try again.",
      code: "INVALID_CODE",
    };
  }

  // Ensure Cloud Firestore document exists before running distributed transaction
  try {
    const db = getAdminFirestore();
    const inviteRef = db.collection("invitations").doc(invitationId);
    const snap = await inviteRef.get();
    if (!snap.exists) {
      const localInv = invitationsMap.get(invitationId);
      if (localInv) {
        await inviteRef.set({
          ...localInv,
          createdAt: localInv.createdAt,
          expiresAt: localInv.expiresAt,
        });
        await db.collection("rooms").doc(localInv.roomId).set({
          roomId: localInv.roomId,
          roomCode: localInv.roomId,
          status: "PENDING",
          hostUid: localInv.hostUid,
          memberUids: [localInv.hostUid],
          createdTimestamp: localInv.createdAt,
        });
      }
    }
  } catch (fsSyncErr) {
    console.warn("[Firestore Pre-Sync Notice]:", (fsSyncErr as Error)?.message);
  }

  // 4. AUTHORITATIVE DISTRIBUTED TRANSACTION INVOCATION
  const txResult = await consumeInvitationDistributedTransaction(invitationId, guestUid);

  if (!txResult.success) {
    recordFailedAttempt(clientIp);
    return {
      success: false,
      error: txResult.error,
      code: txResult.code,
    };
  }

  // 5. TRANSACTION COMMITTED SUCCESSFULLY -> Synchronize local in-memory & disk state
  const now = Date.now();
  const invitation = invitationsMap.get(invitationId);
  if (invitation) {
    invitation.status = "ACCEPTED";
    invitation.consumedAt = now;
    invitation.guestUid = guestUid;
    codeHashMap.delete(codeHash);
    persistInvitationsToDisk();
  }

  const roomId = txResult.roomId!;
  const hostUid = txResult.hostUid || TANVIR_UID;
  const room = getOrCreateRoom(roomId);
  const currentMembers = room.memberUids || [hostUid];

  room.status = "ACTIVE";
  room.guestUid = guestUid;
  room.memberUids = Array.from(new Set([...currentMembers, guestUid]));
  room.activatedAt = now;
  room.participants.Subhana.online = true;
  room.participants.Subhana.lastHeartbeat = now;

  room.chat.push({
    id: `msg-join-${now}`,
    sender: "System",
    receiver: "All",
    content: "Subhana entered the private room. Your encrypted couple sanctuary is now active ❤️",
    timestamp: now,
    type: "system",
  });

  if (invitationId) {
    activeHostPlaintextCodes.delete(invitationId);
  }
  resetFailedAttempts(clientIp);

  // 6. SSE NOTIFICATIONS DISPATCHED ONLY AFTER SUCCESSFUL TRANSACTION COMMIT
  try {
    if (typeof broadcastRoomState === "function") {
      broadcastRoomState(room);
    } else {
      dispatchRoomAction(roomId, { type: "heartbeat", participant: "Subhana" });
    }
  } catch {
    try {
      dispatchRoomAction(roomId, { type: "heartbeat", participant: "Subhana" });
    } catch {
      // ignore
    }
  }

  return {
    success: true,
    roomId,
    roomCode: roomId,
    hostUid,
    guestUid,
    status: "ACCEPTED",
  };
}

/**
 * Revoke invitation by host
 */
export function revokeRoomInvitation(
  invitationId: string,
  hostUid: string
): { success: boolean; error?: string } {
  const inv = invitationsMap.get(invitationId);
  if (!inv) {
    return { success: false, error: "Invitation not found." };
  }

  if (inv.hostUid !== hostUid) {
    return { success: false, error: "Unauthorized. Only the host can revoke this invitation." };
  }

  if (inv.status !== "PENDING") {
    return { success: false, error: `Cannot revoke invitation with status '${inv.status}'.` };
  }

  inv.status = "REVOKED";
  inv.revokedAt = Date.now();
  codeHashMap.delete(inv.codeHash);
  activeHostPlaintextCodes.delete(invitationId);
  persistInvitationsToDisk();

  try {
    const db = getAdminFirestore();
    db.collection("invitations").doc(invitationId).update({
      status: "REVOKED",
      revokedAt: inv.revokedAt,
      updatedAt: inv.revokedAt,
    }).catch((err) => console.warn("[Firestore Revoke Notice]:", err?.message));
  } catch (dbErr) {
    console.warn("[Firestore Admin Init Notice]:", (dbErr as Error)?.message);
  }

  return { success: true };
}

/**
 * Retrieve active plaintext code for host (for restoring view on modal reopen)
 * Strictly verifies that the caller is the host and the invitation is still pending/unexpired.
 */
export function getActiveInvitationCodeForHost(hostUid: string, invitationId: string): string | null {
  const item = activeHostPlaintextCodes.get(invitationId);
  if (!item) return null;
  if (item.hostUid !== hostUid || item.expiresAt <= Date.now()) {
    activeHostPlaintextCodes.delete(invitationId);
    return null;
  }
  return item.code;
}
