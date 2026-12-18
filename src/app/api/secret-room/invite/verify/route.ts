import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/room/serverAuth";
import { verifyAndConsumeInvitation } from "@/lib/room/invitationStore";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const body = await req.json().catch(() => ({}));
    const { code, idToken } = body;

    const auth = await authenticateRequest(req, idToken);

    if (!auth) {
      const hasToken = Boolean(idToken || req.headers.get("authorization"));
      return NextResponse.json(
        {
          success: false,
          error: hasToken
            ? "Access denied. Only Subhana is authorized to accept room invitations."
            : "Authentication required. Please sign in as Subhana first.",
          code: hasToken ? "FORBIDDEN" : "UNAUTHENTICATED",
        },
        { status: hasToken ? 403 : 401 }
      );
    }

    // Only guest Subhana can use this invitation code
    if (auth.participant !== "Subhana") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Subhana is authorized to accept room invitations.", code: "FORBIDDEN" },
        { status: 403 }
      );
    }

    const result = await verifyAndConsumeInvitation(code, auth.uid, "Subhana", ip);

    if (!result.success) {
      const status = result.code === "RATE_LIMITED" ? 429 : result.code === "UNAUTHORIZED_GUEST" ? 403 : 400;
      return NextResponse.json(
        { success: false, error: result.error, code: result.code },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      roomId: result.roomId,
      roomCode: result.roomCode,
      hostUid: result.hostUid,
      guestUid: result.guestUid,
      status: result.status,
    });
  } catch (error) {
    console.error("Error verifying room invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify invitation code.", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
