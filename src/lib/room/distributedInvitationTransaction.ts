import { getAdminFirestore } from "@/lib/firebase/admin";
import { TANVIR_UID, SUBHANA_UID } from "@/lib/room/serverAuth";

export interface TransactionConsumptionResult {
  success: boolean;
  roomId?: string;
  hostUid?: string;
  error?: string;
  code?: string;
}

/**
 * Atomically consumes a Secret Room invitation and activates the room
 * using Cloud Firestore runTransaction().
 *
 * Adheres strictly to the 15 Distributed Transaction Requirements:
 * 1. Transaction reads occur strictly before transaction writes.
 * 2. Status, expiry, revocation, and exact guest UID verified within transaction.
 * 3. Room capacity verified within transaction (maximum 2 participants).
 * 4. Zero external side effects (SSE, file writes) inside the retryable transaction callback.
 * 5. Atomic single-use consumption guaranteed across independent server instances.
 */
export async function consumeInvitationDistributedTransaction(
  invitationId: string,
  guestUid: string
): Promise<TransactionConsumptionResult> {
  const db = getAdminFirestore();
  const inviteRef = db.collection("invitations").doc(invitationId);

  try {
    const result = await db.runTransaction(async (transaction) => {
      // -------------------------------------------------------------
      // PHASE 1: TRANSACTION READS (Must precede all writes)
      // -------------------------------------------------------------

      // 1. Read invitation document
      const inviteSnap = await transaction.get(inviteRef);
      if (!inviteSnap.exists) {
        return {
          success: false,
          error: "Invitation not found.",
          code: "NOT_FOUND",
        };
      }

      const invite = inviteSnap.data()!;
      const now = Date.now();

      // 2. Verify revocation first
      if (invite.status === "REVOKED" || invite.revokedAt != null) {
        return {
          success: false,
          error: "This invitation was revoked by the host.",
          code: "REVOKED",
        };
      }

      // 3. Verify status
      if (invite.status !== "PENDING") {
        return {
          success: false,
          error: invite.status === "ACCEPTED"
            ? "This invitation code has already been used."
            : `Invitation is no longer pending (current status: ${invite.status}).`,
          code: invite.status === "ACCEPTED" ? "ALREADY_USED" : "NOT_PENDING",
        };
      }

      // 4. Verify expiry
      if (invite.expiresAt && now > invite.expiresAt) {
        // Mark expired in write phase
        transaction.update(inviteRef, {
          status: "EXPIRED",
          updatedAt: now,
        });
        return {
          success: false,
          error: "This invitation code has expired.",
          code: "EXPIRED",
        };
      }

      // 5. Verify exact guest UID authorization
      if (guestUid !== SUBHANA_UID) {
        return {
          success: false,
          error: "Unauthorized guest UID. Only Subhana may consume this invitation.",
          code: "UNAUTHORIZED_GUEST",
        };
      }

      if (invite.guestUid && invite.guestUid !== guestUid) {
        return {
          success: false,
          error: "This invitation was designated for a different guest.",
          code: "GUEST_MISMATCH",
        };
      }

      // 6. Read target room document
      const roomId = invite.roomId;
      const roomRef = db.collection("rooms").doc(roomId);
      const roomSnap = await transaction.get(roomRef);

      // 7. Verify room capacity (Strict maximum 2 members)
      if (roomSnap.exists) {
        const roomData = roomSnap.data()!;
        const currentMembers: string[] = roomData.memberUids || [];
        if (currentMembers.length >= 2 && !currentMembers.includes(guestUid)) {
          return {
            success: false,
            error: "Room is already at maximum capacity (2 participants).",
            code: "ROOM_CAPACITY_EXCEEDED",
          };
        }
      }

      // -------------------------------------------------------------
      // PHASE 2: TRANSACTION WRITES (Atomic single-use state mutation)
      // -------------------------------------------------------------

      // 8. Consume invitation atomically
      transaction.update(inviteRef, {
        status: "ACCEPTED",
        guestUid: guestUid,
        consumedAt: now,
        updatedAt: now,
      });

      // 9. Add guest membership & activate room atomically
      if (roomSnap.exists) {
        const roomData = roomSnap.data()!;
        const currentMembers: string[] = roomData.memberUids || [];
        const updatedMembers = Array.from(new Set([...currentMembers, guestUid]));

        transaction.update(roomRef, {
          status: "ACTIVE",
          guestUid: guestUid,
          memberUids: updatedMembers,
          activatedAt: now,
          updatedAt: now,
        });
      } else {
        transaction.set(roomRef, {
          roomCode: roomId,
          roomId: roomId,
          status: "ACTIVE",
          hostUid: invite.hostUid || TANVIR_UID,
          guestUid: guestUid,
          memberUids: [invite.hostUid || TANVIR_UID, guestUid],
          createdTimestamp: now,
          activatedAt: now,
          updatedAt: now,
        });
      }

      return {
        success: true,
        roomId: roomId,
        hostUid: invite.hostUid,
      };
    });

    return result;
  } catch (err: unknown) {
    console.error("[Distributed Invitation Transaction Error]:", err);
    return {
      success: false,
      error: (err as Error)?.message || "Distributed transaction failed.",
      code: "TRANSACTION_ERROR",
    };
  }
}
