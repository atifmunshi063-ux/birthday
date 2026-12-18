import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/room/serverAuth";
import {
  getInvitation,
  getInvitationByRoomId,
  getActiveInvitationForHost,
  getActiveInvitationCodeForHost,
} from "@/lib/room/invitationStore";
import { getOrCreateRoom } from "@/lib/multiplayer/roomStore";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const idToken = searchParams.get("idToken") || undefined;
    const auth = await authenticateRequest(req, idToken);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const invitationId = searchParams.get("invitationId");
    const roomId = searchParams.get("roomId");

    let invitation = null;
    if (invitationId) {
      invitation = getInvitation(invitationId);
    } else if (roomId) {
      invitation = getInvitationByRoomId(roomId);
    } else if (auth.participant === "Tanvir") {
      invitation = getActiveInvitationForHost(auth.uid);
    }

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: "Invitation not found.", status: "NONE" },
        { status: 404 }
      );
    }

    // Verify membership: caller must be host or guest
    if (auth.uid !== invitation.hostUid && auth.uid !== invitation.guestUid && auth.participant !== "Subhana") {
      return NextResponse.json(
        { success: false, error: "Access denied." },
        { status: 403 }
      );
    }

    const room = getOrCreateRoom(invitation.roomId);

    // If caller is host Tanvir and invitation is PENDING, retrieve the active code so UI can restore view
    let activeHostCode: string | undefined = undefined;
    if (auth.participant === "Tanvir" && auth.uid === invitation.hostUid && invitation.status === "PENDING") {
      const codeFromStore = getActiveInvitationCodeForHost(auth.uid, invitation.invitationId);
      if (codeFromStore) {
        activeHostCode = codeFromStore;
      }
    }

    return NextResponse.json({
      success: true,
      invitation: {
        invitationId: invitation.invitationId,
        roomId: invitation.roomId,
        roomCode: invitation.roomCode,
        hostUid: invitation.hostUid,
        status: invitation.status,
        expiresAt: invitation.expiresAt,
        guestUid: invitation.guestUid,
        consumedAt: invitation.consumedAt,
        ...(activeHostCode ? { code: activeHostCode } : {}),
      },
      room: {
        roomId: room.roomCode,
        status: room.status || "PENDING",
        memberCount: (room.memberUids || [invitation.hostUid]).length,
        activatedAt: room.activatedAt,
        isGuestJoined: Boolean(room.guestUid && room.status === "ACTIVE"),
      },
    });
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_PRERENDER")) {
      throw error;
    }
    console.error("Error checking invitation status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to check invitation status." },
      { status: 500 }
    );
  }
}
