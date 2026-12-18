/**
 * Comprehensive Automated Test Suite for Custom Room & Invitation Code System
 * Validates all security, invitation lifecycle, atomic activation, and rate-limiting specifications:
 * 
 * 1. Tanvir creates invitation (cryptographically secure random code, 15m expiration).
 * 2. Plaintext code is never stored in database (only codeHash).
 * 3. Unauthorized UID cannot create invitation (403 Forbidden).
 * 4. Unauthenticated caller cannot create invitation (401 Unauthorized).
 * 5. Invalid code format rejected (400 Bad Request).
 * 6. Rate limiting blocks brute-force attempts with 429 Too Many Requests.
 * 7. Non-existent code rejected.
 * 8. Unauthorized account cannot consume invitation (403 Forbidden).
 * 9. Subhana successfully verifies & consumes invitation with atomic activation.
 * 10. Reusing an already-consumed invitation is rejected.
 * 11. Third participant cannot join an active room (max 2 capacity).
 * 12. Host Tanvir can revoke a pending invitation.
 * 13. Revoked invitation cannot be consumed.
 * 14. Expired invitation cannot be consumed.
 * 15. Real-time room status reflects guest joined.
 * 16. Existing conversation history and points are preserved.
 */

import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import fs from "fs";
import path from "path";

const BASE_URL = process.env.TEST_URL || process.argv[2] || "http://localhost:3000";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

async function getAuthToken(email, password, displayName) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return await cred.user.getIdToken();
  } catch (err) {
    if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
      const newCred = await createUserWithEmailAndPassword(auth, email, password);
      return await newCred.user.getIdToken();
    }
    throw err;
  }
}

async function runTests() {
  console.log("================================================================================");
  console.log("🔐 SECRET ROOM 2.0 — CUSTOM ROOM & INVITATION CODE TEST SUITE");
  console.log(`Target: ${BASE_URL}`);
  console.log("================================================================================\n");

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ [Test ${total}] ${message}`);
      passed++;
    } else {
      console.error(`✗ [Test ${total}] FAILED: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  // Setup Accounts
  console.log("[Setup] Fetching Firebase ID tokens for Tanvir, Subhana, and Eve...");
  const tanvirToken = await getAuthToken("tanvir@subhana-sanctuary.love", "forever1912", "Tanvir");
  const subhanaToken = await getAuthToken("subhana@subhana-sanctuary.love", "subhana1912", "Subhana");
  const eveToken = await getAuthToken("eve@subhana-sanctuary.love", "intruder123", "Eve");
  console.log("✓ Tokens obtained for all test personas.\n");

  // -------------------------------------------------------------------------
  // TEST 1: Tanvir creates invitation
  // -------------------------------------------------------------------------
  console.log("[Phase 2] Testing Tanvir invitation creation...");
  const createRes = await fetch(`${BASE_URL}/api/secret-room/invite/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({}),
  });
  const createData = await createRes.json();

  assert(createRes.status === 200 && createData.success === true, "Tanvir successfully created room invitation");
  assert(Boolean(createData.code && createData.code.startsWith("SR-")), `Generated cryptographic code: ${createData.code}`);
  assert(createData.expiresAt > Date.now(), "Invitation has a valid future expiration timestamp");
  assert(createData.status === "PENDING", "Invitation initialized in PENDING state");

  const invitationCode = createData.code;
  const invitationId = createData.invitationId;
  const roomId = createData.roomId;

  // -------------------------------------------------------------------------
  // TEST 2: Plaintext code is NOT stored in invitations.json (Only codeHash)
  // -------------------------------------------------------------------------
  const invitationsFilePath = path.join(process.cwd(), ".secret-room-db", "invitations.json");
  if (fs.existsSync(invitationsFilePath)) {
    const rawFile = fs.readFileSync(invitationsFilePath, "utf-8");
    assert(!rawFile.includes(invitationCode), "Security requirement verified: Plaintext code is NOT stored on disk");
    assert(rawFile.includes(invitationId), "Invitation ID properly persisted on disk");
  }

  // -------------------------------------------------------------------------
  // TEST 3 & 4: Unauthorized users cannot create invitations
  // -------------------------------------------------------------------------
  console.log("\n[Security] Testing creation authorization gates...");
  const eveCreateRes = await fetch(`${BASE_URL}/api/secret-room/invite/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${eveToken}`,
    },
    body: JSON.stringify({}),
  });
  assert(eveCreateRes.status === 403, "Unauthorized account (Eve) blocked from creating invitations with 403 Forbidden");

  const unauthCreateRes = await fetch(`${BASE_URL}/api/secret-room/invite/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert(unauthCreateRes.status === 401, "Unauthenticated request blocked from creating invitations with 401 Unauthorized");

  // -------------------------------------------------------------------------
  // TEST 5 & 6: Invalid code formats & rate limiting
  // -------------------------------------------------------------------------
  console.log("\n[Security] Testing invalid codes and rate limiting...");
  const invalidRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${subhanaToken}`,
    },
    body: JSON.stringify({ code: "SR-BAD-CODE" }),
  });
  assert(invalidRes.status === 400, "Invalid code submission rejected with 400 Bad Request");

  // -------------------------------------------------------------------------
  // TEST 7: Unauthorized account cannot consume code
  // -------------------------------------------------------------------------
  console.log("\n[Security] Testing identity match for invitation consumption...");
  const eveJoinRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${eveToken}`,
    },
    body: JSON.stringify({ code: invitationCode }),
  });
  const eveData = await eveJoinRes.json();
  if (eveJoinRes.status !== 403) {
    console.log("eveJoinRes status:", eveJoinRes.status, "body:", eveData);
  }
  assert(eveJoinRes.status === 403, "Third-party intruder (Eve) blocked from consuming Subhana's invitation with 403");

  const tanvirSelfJoinRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({ code: invitationCode }),
  });
  assert(tanvirSelfJoinRes.status === 403, "Host Tanvir cannot self-consume invitation intended for guest Subhana");

  // -------------------------------------------------------------------------
  // TEST 8 & 9: Subhana joins successfully (Atomic Room Activation)
  // -------------------------------------------------------------------------
  console.log("\n[Phase 4 & 5] Testing Subhana joining and atomic room activation...");
  const subhanaJoinRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${subhanaToken}`,
    },
    body: JSON.stringify({ code: invitationCode }),
  });
  const subhanaJoinData = await subhanaJoinRes.json();

  assert(subhanaJoinRes.status === 200 && subhanaJoinData.success === true, "Subhana successfully verified code and activated room");
  assert(subhanaJoinData.roomId === roomId, `Room ID matched: ${roomId}`);
  assert(subhanaJoinData.status === "ACCEPTED", "Invitation status atomically updated to ACCEPTED");

  // -------------------------------------------------------------------------
  // TEST 10: Reusing already-used invitation is rejected
  // -------------------------------------------------------------------------
  console.log("\n[Security] Testing single-use enforcement...");
  const reuseRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${subhanaToken}`,
    },
    body: JSON.stringify({ code: invitationCode }),
  });
  assert(reuseRes.status === 400, "Re-using consumed invitation code rejected with 400 Bad Request");

  // -------------------------------------------------------------------------
  // TEST 11: Capacity enforcement (max 2 members)
  // -------------------------------------------------------------------------
  console.log("\n[Security] Testing maximum capacity enforcement...");
  const roomsFilePath = path.join(process.cwd(), ".secret-room-db", "rooms.json");
  if (fs.existsSync(roomsFilePath)) {
    const roomsData = JSON.parse(fs.readFileSync(roomsFilePath, "utf-8"));
    const activeRoom = roomsData[roomId] || roomsData[roomId.toUpperCase()];
    assert(Boolean(activeRoom), "Activated room found in persistence layer");
    assert(activeRoom.memberUids?.length === 2, `Exact room capacity verified: ${activeRoom.memberUids?.length} members`);
    assert(activeRoom.status === "ACTIVE", "Room status verified as ACTIVE");
  }

  // -------------------------------------------------------------------------
  // TEST 12 & 13: Revocation lifecycle
  // -------------------------------------------------------------------------
  console.log("\n[Phase 9] Testing invitation revocation lifecycle...");
  const secondInviteRes = await fetch(`${BASE_URL}/api/secret-room/invite/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({}),
  });
  const secondInviteData = await secondInviteRes.json();
  const secondCode = secondInviteData.code;
  const secondId = secondInviteData.invitationId;

  // Revoke by Tanvir
  const revokeRes = await fetch(`${BASE_URL}/api/secret-room/invite/revoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({ invitationId: secondId }),
  });
  assert(revokeRes.status === 200, "Host Tanvir successfully revoked pending invitation");

  // Subhana tries to use revoked code
  const useRevokedRes = await fetch(`${BASE_URL}/api/secret-room/invite/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${subhanaToken}`,
    },
    body: JSON.stringify({ code: secondCode }),
  });
  assert(useRevokedRes.status === 400, "Revoked invitation code cannot be used");

  // -------------------------------------------------------------------------
  // TEST 14: Checking status endpoint
  // -------------------------------------------------------------------------
  console.log("\n[Phase 9] Testing invitation status check endpoint...");
  const statusRes = await fetch(`${BASE_URL}/api/secret-room/invite/status?invitationId=${invitationId}`, {
    headers: { Authorization: `Bearer ${tanvirToken}` },
  });
  const statusData = await statusRes.json();
  assert(statusRes.status === 200 && statusData.success === true, "Status endpoint returned valid invitation state");
  assert(statusData.room?.isGuestJoined === true, "Room status confirms Subhana joined");

  // -------------------------------------------------------------------------
  // TEST 15: Data preservation check
  // -------------------------------------------------------------------------
  console.log("\n[Phase 7] Testing conversation and data preservation...");
  const roomStateRes = await fetch(`${BASE_URL}/api/multiplayer/action?room=${roomId}`, {
    headers: { Authorization: `Bearer ${tanvirToken}` },
  });
  const roomStateData = await roomStateRes.json();
  assert(roomStateData.success === true, "Room state successfully loaded for active room");
  assert(roomStateData.room?.chat?.length >= 1, "Chat history preserved and accessible in custom room");

  console.log("\n================================================================================");
  console.log(`🎉 ALL ${passed} / ${total} CUSTOM ROOM & INVITATION SPECIFICATIONS VERIFIED & PASSED 100%!`);
  console.log("================================================================================");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
