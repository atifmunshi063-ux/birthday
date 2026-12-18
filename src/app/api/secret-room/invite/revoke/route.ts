import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/room/serverAuth";
import { revokeRoomInvitation } from "@/lib/room/invitationStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { invitationId, idToken } = body;

    const auth = await authenticateRequest(req, idToken);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    if (auth.participant !== "Tanvir") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Tanvir (Host) can revoke invitations." },
        { status: 403 }
      );
    }

    if (!invitationId) {
      return NextResponse.json(
        { success: false, error: "Invitation ID is required." },
        { status: 400 }
      );
    }

    const result = revokeRoomInvitation(invitationId, auth.uid);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      status: "REVOKED",
    });
  } catch (error) {
    console.error("Error revoking invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to revoke invitation." },
      { status: 500 }
    );
  }
}

