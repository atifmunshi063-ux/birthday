import { NextRequest } from "next/server";
import { authenticateRequest, SECRET_ROOM_COOKIE_NAME } from "@/lib/room/serverAuth";
import {
  getOrCreateRoom,
  subscribeToRoom,
  sanitizeRoomForParticipant,
} from "@/lib/multiplayer/roomStore";
import { RoomState } from "@/types/secretRoom";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramParticipant = searchParams.get("participant");
  if (paramParticipant && paramParticipant !== "Tanvir" && paramParticipant !== "Subhana") {
    return new Response(
      JSON.stringify({ success: false, error: "Access denied. Only Tanvir and Subhana may subscribe to room stream." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  // P0-7: Strictly authenticate caller via verified session cookie or ID token
  const auth = await authenticateRequest(req);
  if (!auth) {
    const hasToken = Boolean(req.headers.get("authorization") || req.cookies.get(SECRET_ROOM_COOKIE_NAME));
    return new Response(
      JSON.stringify({ success: false, error: hasToken ? "Access denied. Only Tanvir and Subhana may subscribe to room stream." : "Authentication required to subscribe to Secret Room stream." }),
      { status: hasToken ? 403 : 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const roomCode = searchParams.get("room") || "SUBHANA-FOREVER";
  const initialRoom = getOrCreateRoom(roomCode);

  // Active room membership check: caller's exact UID must be in memberUids if present
  if (initialRoom.memberUids && initialRoom.memberUids.length > 0) {
    if (!initialRoom.memberUids.includes(auth.uid)) {
      return new Response(
        JSON.stringify({ success: false, error: "Access denied. You are not an authorized member of this room." }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // Derive participant strictly from verified authentication
  const participant = auth.participant;

  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: NodeJS.Timeout | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      // Send initial state immediately
      const sanitized = sanitizeRoomForParticipant(initialRoom, participant);
      controller.enqueue(
        encoder.encode(`event: room_update\ndata: ${JSON.stringify(sanitized)}\n\n`)
      );

      // Subscribe to real-time broadcasts
      unsubscribe = subscribeToRoom(roomCode, (updatedRoom: RoomState) => {
        try {
          const sanitizedUpdate = sanitizeRoomForParticipant(updatedRoom, participant);
          controller.enqueue(
            encoder.encode(`event: room_update\ndata: ${JSON.stringify(sanitizedUpdate)}\n\n`)
          );
        } catch {
          // Stream might be closed
        }
      });

      // Keepalive heartbeat every 12 seconds
      heartbeatTimer = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`event: ping\ndata: ${Date.now()}\n\n`));
        } catch {
          if (heartbeatTimer) clearInterval(heartbeatTimer);
        }
      }, 12000);
    },
    cancel() {
      if (unsubscribe) unsubscribe();
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    },
  });

  req.signal.addEventListener("abort", () => {
    if (unsubscribe) unsubscribe();
    if (heartbeatTimer) clearInterval(heartbeatTimer);
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
