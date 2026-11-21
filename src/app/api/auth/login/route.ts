import { NextRequest, NextResponse } from "next/server";
import {
  verifyPassword,
  createSessionToken,
  SESSION_COOKIE_NAME,
  getClientIp,
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateStatus = checkRateLimit(ip);

  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many attempts. For your protection, please wait ${rateStatus.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateStatus.retryAfterSeconds || 60),
        },
      }
    );
  }

  try {
    const body = await req.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { success: false, error: "Please enter your secret password." },
        { status: 400 }
      );
    }

    const isValid = await verifyPassword(password);

    if (!isValid) {
      const { remaining, blocked } = recordFailedAttempt(ip);
      const errorMsg = blocked
        ? "Too many failed attempts. Access has been temporarily locked for 15 minutes."
        : `Incorrect password. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`;

      return NextResponse.json(
        { success: false, error: errorMsg, remainingAttempts: remaining },
        { status: 401 }
      );
    }

    // Reset rate limit on success
    resetRateLimit(ip);

    // Create session token
    const token = await createSessionToken();

    const response = NextResponse.json({
      success: true,
      message: "Welcome to your little world, Subhana!",
      user: "Subhana",
    });

    // Set secure HTTP-only cookie
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while verifying. Please try again." },
      { status: 500 }
    );
  }
}
