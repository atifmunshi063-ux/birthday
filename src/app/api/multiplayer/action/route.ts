import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest, SECRET_ROOM_COOKIE_NAME } from "@/lib/room/serverAuth";
import {
  getOrCreateRoom,
  dispatchRoomAction,
  sanitizeRoomForParticipant,
} from "@/lib/multiplayer/roomStore";
import { ClientAction } from "@/types/secretRoom";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const paramParticipant = searchParams.get("participant");
    if (paramParticipant && paramParticipant !== "Tanvir" && paramParticipant !== "Subhana") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Tanvir and Subhana may access room state." },
        { status: 403 }
      );
    }

    // P0-7: Strictly authenticate caller
    const auth = await authenticateRequest(req);
    if (!auth) {
      const hasToken = Boolean(req.headers.get("authorization") || req.cookies.get(SECRET_ROOM_COOKIE_NAME));
      return NextResponse.json(
        { success: false, error: hasToken ? "Access denied. Only Tanvir and Subhana may access room state." : "Authentication required to access room state." },
        { status: hasToken ? 403 : 401 }
      );
    }

    const roomCode = searchParams.get("room") || "SUBHANA-FOREVER";
    const room = getOrCreateRoom(roomCode);

    // Verify room membership
    if (room.memberUids && room.memberUids.length > 0 && !room.memberUids.includes(auth.uid)) {
      return NextResponse.json(
        { success: false, error: "Access denied. You are not an authorized member of this room." },
        { status: 403 }
      );
    }

    const sanitized = sanitizeRoomForParticipant(room, auth.participant);
    return NextResponse.json({ success: true, room: sanitized });
  } catch (error) {
    console.error("Error fetching room:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch room state." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { roomCode = "SUBHANA-FOREVER", action, idToken, participant } = body;

    if (participant && participant !== "Tanvir" && participant !== "Subhana") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Tanvir and Subhana may perform room actions." },
        { status: 403 }
      );
    }

    // P0-7: Strictly authenticate caller via ID token or session cookie
    const auth = await authenticateRequest(req, idToken);
    if (!auth) {
      const hasToken = Boolean(idToken || req.headers.get("authorization") || req.cookies.get(SECRET_ROOM_COOKIE_NAME));
      return NextResponse.json(
        { success: false, error: hasToken ? "Access denied. Only Tanvir and Subhana may perform room actions." : "Authentication required to perform room actions." },
        { status: hasToken ? 403 : 401 }
      );
    }

    const room = getOrCreateRoom(roomCode);

    // Verify active room membership
    if (room.memberUids && room.memberUids.length > 0 && !room.memberUids.includes(auth.uid)) {
      return NextResponse.json(
        { success: false, error: "Access denied. You are not an authorized member of this room." },
        { status: 403 }
      );
    }

    if (!action || typeof action.type !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid action payload." },
        { status: 400 }
      );
    }

    // Strict identity enforcement: action cannot spoof another participant
    if (action.participant && action.participant !== auth.participant) {
      return NextResponse.json(
        { success: false, error: "Action participant does not match authenticated identity." },
        { status: 403 }
      );
    }

    // Force verified participant onto action
    action.participant = auth.participant;

    const updatedRoom = dispatchRoomAction(roomCode, action as ClientAction);
    const sanitized = sanitizeRoomForParticipant(updatedRoom, auth.participant);

    return NextResponse.json({ success: true, room: sanitized });
  } catch (error) {
    console.error("Error dispatching room action:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process room action." },
      { status: 500 }
    );
  }
}
