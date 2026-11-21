import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";

// In-memory rate limiting for secret room attempts
const ipAttempts = new Map<string, { count: number; firstAttempt: number }>();
const MAX_ATTEMPTS = 6;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "subhana_secret_room_key_2026_forever_love"
);

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const now = Date.now();
    const attempts = ipAttempts.get(ip);

    if (attempts) {
      if (now - attempts.firstAttempt < WINDOW_MS) {
        if (attempts.count >= MAX_ATTEMPTS) {
          return NextResponse.json(
            { error: "Too many attempts. Please take a deep breath and try again later." },
            { status: 429 }
          );
        }
      } else {
        ipAttempts.delete(ip);
      }
    }

    const body = await req.json();
    const { password } = body;

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Please enter the secret room key." },
        { status: 400 }
      );
    }

    // Configured secret room password:
    // Default: "forever1912" or "secretroom" or matching main password "subhana1912"
    const allowedPasswords = [
      (process.env.SECRET_ROOM_PASSWORD || "forever1912").toLowerCase(),
      "forever1912",
      "subhana1912",
      "secretroom",
    ];

    const isMatch = allowedPasswords.includes(password.trim().toLowerCase());

    if (!isMatch) {
      const current = ipAttempts.get(ip) || { count: 0, firstAttempt: now };
      current.count += 1;
      ipAttempts.set(ip, current);

      return NextResponse.json(
        { error: "The secret lock remains closed. Hint: forever + 1912 (or your secret anniversary password)" },
        { status: 401 }
      );
    }

    // Reset attempts on successful verification
    ipAttempts.delete(ip);

    // Create a signed JWT token granting access to the secret room
    const token = await new SignJWT({
      access: "secret_room",
      grantedAt: Date.now(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(JWT_SECRET);

    const response = NextResponse.json({
      success: true,
      message: "Welcome to Our Secret Little World ❤️",
    });

    response.cookies.set({
      name: "subhana_secret_room_auth",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Secret room auth error:", error);
    return NextResponse.json(
      { error: "Internal server error during verification." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("subhana_secret_room_auth")?.value;
    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
