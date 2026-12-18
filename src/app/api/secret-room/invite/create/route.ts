import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest, TANVIR_UID } from "@/lib/room/serverAuth";
import { createRoomInvitation } from "@/lib/room/invitationStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const auth = await authenticateRequest(req, body.idToken);

    if (!auth) {
      const hasToken = Boolean(body.idToken || req.headers.get("authorization"));
      return NextResponse.json(
        {
          success: false,
          error: hasToken
            ? "Access denied. Only Tanvir is authorized to create rooms."
            : "Authentication required to create a secret room.",
        },
        { status: hasToken ? 403 : 401 }
      );
    }

    // Only host Tanvir can create a room invitation
    if (auth.participant !== "Tanvir") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Tanvir (Host) can create room invitations." },
        { status: 403 }
      );
    }

    const hostUid = auth.uid === TANVIR_UID ? auth.uid : TANVIR_UID;
    const result = createRoomInvitation(hostUid, "Tanvir");

    return NextResponse.json({
      success: true,
      invitationId: result.invitationId,
      roomId: result.roomId,
      roomCode: result.roomCode,
      code: result.code,
      expiresAt: result.expiresAt,
      status: result.status,
    });
  } catch (error) {
    console.error("Error creating room invitation:", error);
    return NextResponse.json(
      { success: false, error: (error as Error)?.message || "Failed to create room invitation." },
      { status: 500 }
    );
  }
}
