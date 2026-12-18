/**
 * Genuine Firestore Distributed Transaction Test Suite (Task 1 & Task 5)
 * Tests Cloud Firestore runTransaction() atomicity, concurrency, retry, and validation rules.
 */

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
}

import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const TARGET_PROJECT = "birthday-ed004";
const TANVIR_UID = "tgrgg6pBMVFqiNX4e8Y0nlleVSfO";
const SUBHANA_UID = "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp";
const EVE_UID = "intruder-eve-uid-88888";

const app = getApps().length === 0 ? initializeApp({ projectId: TARGET_PROJECT }) : getApp();
const db = getFirestore(app);

let passed = 0;
let total = 0;

function assert(condition, message) {
  total++;
  if (condition) {
    passed++;
    console.log(`✓ [Test ${total}] PASS: ${message}`);
  } else {
    console.error(`❌ [Test ${total}] FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function consumeInvitationDistributedTransaction(invitationId, guestUid) {
  const inviteRef = db.collection("invitations").doc(invitationId);

  try {
    return await db.runTransaction(async (transaction) => {
      // 1. Transaction reads precede writes
      const inviteSnap = await transaction.get(inviteRef);
      if (!inviteSnap.exists) {
        return { success: false, error: "Invitation not found.", code: "NOT_FOUND" };
      }

      const invite = inviteSnap.data();
      const now = Date.now();

      // 2. Verify revocation first
      if (invite.status === "REVOKED" || invite.revokedAt != null) {
        return { success: false, error: "Invitation was revoked by the host.", code: "REVOKED" };
      }

      // 3. Verify status
      if (invite.status !== "PENDING") {
        return { success: false, error: `Invitation status is ${invite.status}`, code: "NOT_PENDING" };
      }

      // 4. Verify expiry
      if (invite.expiresAt && now > invite.expiresAt) {
        transaction.update(inviteRef, { status: "EXPIRED", updatedAt: now });
        return { success: false, error: "Invitation code expired.", code: "EXPIRED" };
      }

      // 5. Verify exact guest UID
      if (guestUid !== SUBHANA_UID) {
        return { success: false, error: "Unauthorized guest UID.", code: "UNAUTHORIZED_GUEST" };
      }
      if (invite.guestUid && invite.guestUid !== guestUid) {
        return { success: false, error: "Invitation designated for another guest.", code: "GUEST_MISMATCH" };
      }

      // 6. Read room document
      const roomId = invite.roomId;
      const roomRef = db.collection("rooms").doc(roomId);
      const roomSnap = await transaction.get(roomRef);

      // 7. Verify room capacity (Max 2 members)
      if (roomSnap.exists) {
        const roomData = roomSnap.data();
        const currentMembers = roomData.memberUids || [];
        if (currentMembers.length >= 2 && !currentMembers.includes(guestUid)) {
          return { success: false, error: "Room at maximum capacity (2).", code: "ROOM_CAPACITY_EXCEEDED" };
        }
      }

      // 8. Atomic writes
      transaction.update(inviteRef, {
        status: "ACCEPTED",
        guestUid,
        consumedAt: now,
        updatedAt: now,
      });

      if (roomSnap.exists) {
        const currentMembers = roomSnap.data().memberUids || [];
        const updatedMembers = Array.from(new Set([...currentMembers, guestUid]));
        transaction.update(roomRef, {
          status: "ACTIVE",
          guestUid,
          memberUids: updatedMembers,
          activatedAt: now,
          updatedAt: now,
        });
      } else {
        transaction.set(roomRef, {
          roomCode: roomId,
          roomId,
          status: "ACTIVE",
          hostUid: invite.hostUid || TANVIR_UID,
          guestUid,
          memberUids: [invite.hostUid || TANVIR_UID, guestUid],
          createdTimestamp: now,
          activatedAt: now,
          updatedAt: now,
        });
      }

      return { success: true, roomId, hostUid: invite.hostUid };
    });
  } catch (err) {
    return { success: false, error: err.message, code: "TRANSACTION_ERROR" };
  }
}

async function runDistributedTransactionTests() {
  console.log("================================================================================");
  console.log("🔥 FIRESTORE DISTRIBUTED TRANSACTION & CONCURRENCY TEST SUITE");
  console.log(`Target Project: ${TARGET_PROJECT} | Emulator: ${process.env.FIRESTORE_EMULATOR_HOST || "none"}`);
  console.log("================================================================================\n");

  const now = Date.now();

  // ---------------------------------------------------------------------------
  // TEST 1: Single-Use Invitation Consumption via runTransaction
  // ---------------------------------------------------------------------------
  console.log("[Phase 1] Testing Atomic Single-Use Invitation Consumption...");
  const inviteId1 = `inv-dist-${now}-1`;
  const roomId1 = `room-dist-${now}-1`;

  await db.collection("invitations").doc(inviteId1).set({
    invitationId: inviteId1,
    roomId: roomId1,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "PENDING",
    createdAt: now,
    expiresAt: now + 3600000,
    consumedAt: null,
    revokedAt: null,
  });

  const res1 = await consumeInvitationDistributedTransaction(inviteId1, SUBHANA_UID);
  assert(res1.success === true && res1.roomId === roomId1, "Transaction successfully consumed invitation and returned room ID");

  const updatedDoc1 = await db.collection("invitations").doc(inviteId1).get();
  assert(updatedDoc1.data().status === "ACCEPTED", "Invitation status atomically transitioned to ACCEPTED in Firestore");

  const roomDoc1 = await db.collection("rooms").doc(roomId1).get();
  assert(
    roomDoc1.data().status === "ACTIVE" &&
    roomDoc1.data().memberUids.length === 2 &&
    roomDoc1.data().memberUids.includes(SUBHANA_UID),
    "Room document atomically activated with exactly 2 members"
  );

  // ---------------------------------------------------------------------------
  // TEST 2: Replay Attack (Already-Consumed Invitation)
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 2] Testing Replay Attack on Consumed Invitation...");
  const replayRes = await consumeInvitationDistributedTransaction(inviteId1, SUBHANA_UID);
  assert(replayRes.success === false && replayRes.code === "NOT_PENDING", "Replaying consumed invitation rejected with NOT_PENDING");

  // ---------------------------------------------------------------------------
  // TEST 3: Concurrent Invitation Consumption (Race Condition Collision)
  // Simulates two independent processes submitting consumption at the exact same millisecond
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 3] Testing Concurrent Consumption Collision across Transactions...");
  const inviteId2 = `inv-dist-${now}-2`;
  const roomId2 = `room-dist-${now}-2`;

  await db.collection("invitations").doc(inviteId2).set({
    invitationId: inviteId2,
    roomId: roomId2,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "PENDING",
    createdAt: now,
    expiresAt: now + 3600000,
    consumedAt: null,
    revokedAt: null,
  });

  // Launch two concurrent transactions simultaneously
  const [concurResA, concurResB] = await Promise.all([
    consumeInvitationDistributedTransaction(inviteId2, SUBHANA_UID),
    consumeInvitationDistributedTransaction(inviteId2, SUBHANA_UID),
  ]);

  const results = [concurResA, concurResB];
  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.filter((r) => !r.success).length;

  assert(
    successCount === 1 && failureCount === 1,
    `Distributed concurrency isolation guaranteed: exactly 1 winner (${successCount}) and 1 conflict rejected (${failureCount})`
  );

  // ---------------------------------------------------------------------------
  // TEST 4: Expired Invitation Rejection
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 4] Testing Expired Invitation Rejection...");
  const inviteId3 = `inv-dist-${now}-3`;
  const roomId3 = `room-dist-${now}-3`;

  await db.collection("invitations").doc(inviteId3).set({
    invitationId: inviteId3,
    roomId: roomId3,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "PENDING",
    createdAt: now - 7200000,
    expiresAt: now - 3600000, // Expired 1 hour ago
    consumedAt: null,
    revokedAt: null,
  });

  const expiredRes = await consumeInvitationDistributedTransaction(inviteId3, SUBHANA_UID);
  assert(expiredRes.success === false && expiredRes.code === "EXPIRED", "Expired invitation rejected with EXPIRED code");

  const expiredDoc = await db.collection("invitations").doc(inviteId3).get();
  assert(expiredDoc.data().status === "EXPIRED", "Transaction atomically updated expired invitation status to EXPIRED");

  // ---------------------------------------------------------------------------
  // TEST 5: Revoked Invitation Rejection
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 5] Testing Revoked Invitation Rejection...");
  const inviteId4 = `inv-dist-${now}-4`;
  const roomId4 = `room-dist-${now}-4`;

  await db.collection("invitations").doc(inviteId4).set({
    invitationId: inviteId4,
    roomId: roomId4,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "REVOKED",
    createdAt: now,
    expiresAt: now + 3600000,
    consumedAt: null,
    revokedAt: now,
  });

  const revokedRes = await consumeInvitationDistributedTransaction(inviteId4, SUBHANA_UID);
  assert(revokedRes.success === false && revokedRes.code === "REVOKED", "Revoked invitation rejected with REVOKED code");

  // ---------------------------------------------------------------------------
  // TEST 6: Unauthorized Guest Rejection
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 6] Testing Unauthorized Guest Rejection...");
  const inviteId5 = `inv-dist-${now}-5`;
  const roomId5 = `room-dist-${now}-5`;

  await db.collection("invitations").doc(inviteId5).set({
    invitationId: inviteId5,
    roomId: roomId5,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "PENDING",
    createdAt: now,
    expiresAt: now + 3600000,
    consumedAt: null,
    revokedAt: null,
  });

  const unauthGuestRes = await consumeInvitationDistributedTransaction(inviteId5, EVE_UID);
  assert(unauthGuestRes.success === false && unauthGuestRes.code === "UNAUTHORIZED_GUEST", "Unauthorized guest UID rejected with UNAUTHORIZED_GUEST");

  // ---------------------------------------------------------------------------
  // TEST 7: Maximum Room Capacity Rejection (Capacity = 2)
  // ---------------------------------------------------------------------------
  console.log("\n[Phase 7] Testing Maximum Room Capacity Enforcement...");
  const inviteId6 = `inv-dist-${now}-6`;
  const roomId6 = `room-dist-${now}-6`;

  // Pre-seed room with 2 members already
  await db.collection("rooms").doc(roomId6).set({
    roomCode: roomId6,
    roomId: roomId6,
    status: "ACTIVE",
    hostUid: TANVIR_UID,
    guestUid: "third-person-already-in",
    memberUids: [TANVIR_UID, "third-person-already-in"],
  });

  await db.collection("invitations").doc(inviteId6).set({
    invitationId: inviteId6,
    roomId: roomId6,
    hostUid: TANVIR_UID,
    guestUid: SUBHANA_UID,
    status: "PENDING",
    createdAt: now,
    expiresAt: now + 3600000,
    consumedAt: null,
    revokedAt: null,
  });

  const capacityRes = await consumeInvitationDistributedTransaction(inviteId6, SUBHANA_UID);
  assert(capacityRes.success === false && capacityRes.code === "ROOM_CAPACITY_EXCEEDED", "Exceeding 2 room members rejected with ROOM_CAPACITY_EXCEEDED");

  console.log("\n================================================================================");
  console.log(`🎉 ALL ${passed} / ${total} DISTRIBUTED TRANSACTION TESTS PASSED 100%!`);
  console.log("================================================================================\n");

  process.exit(0);
}

runDistributedTransactionTests().catch((err) => {
  console.error("\n❌ Distributed transaction test failure:", err);
  process.exit(1);
});
