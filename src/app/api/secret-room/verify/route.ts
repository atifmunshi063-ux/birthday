import { NextRequest, NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import {
  SECRET_ROOM_COOKIE_NAME,
  TANVIR_UID,
  SUBHANA_UID,
  isTanvirIdentity,
  isSubhanaIdentity,
  verifyFirebaseIdToken,
  JWT_SECRET,
} from "@/lib/room/serverAuth";
import { Participant } from "@/types/secretRoom";

// In-memory rate limiting for secret room attempts
const ipAttempts = new Map<string, { count: number; firstAttempt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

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

    const body = await req.json().catch(() => ({}));
    const { password, idToken, participant } = body;

    // Reject invalid participant identity requests immediately
    if (participant && participant !== "Tanvir" && participant !== "Subhana") {
      return NextResponse.json(
        { error: "Access denied. Invalid participant selection." },
        { status: 403 }
      );
    }

    // Security Gate: Disallow unauthenticated identity bypass
    if (!idToken && !password) {
      return NextResponse.json(
        { error: "Access denied. Valid credentials (password or authentication token) are required." },
        { status: 401 }
      );
    }

    // Case 1: Firebase Authentication Token Verification
    // P0-3: Eliminate client-supplied identity override. Derive identity exclusively from verified Firebase UID.
    if (idToken) {
      try {
        const tokenPayload = await verifyFirebaseIdToken(idToken);
        const verifiedUid = (tokenPayload.sub as string) || (tokenPayload.user_id as string) || "";

        const tokenEmail = (tokenPayload.email as string) || "";
        let effectiveParticipant: Participant | null = null;
        if (isTanvirIdentity(verifiedUid, tokenEmail)) {
          effectiveParticipant = "Tanvir";
        } else if (isSubhanaIdentity(verifiedUid, tokenEmail)) {
          effectiveParticipant = "Subhana";
        }

        // Strictly reject any unknown or unapproved identity
        if (!effectiveParticipant) {
          return NextResponse.json(
            { error: "Access denied. Only Tanvir and Subhana's authorized accounts may access the Secret Room." },
            { status: 403 }
          );
        }

        // P0-3: Client-supplied participant parameter is strictly ignored in favor of verified UID
        // effectiveParticipant is derived exclusively from the authenticated token

        // Reset rate limit on verified member request
        ipAttempts.delete(ip);

        // Create signed JWT session token with verified participant identity & exact UID
        const token = await new SignJWT({
          access: "secret_room",
          participant: effectiveParticipant,
          uid: verifiedUid,
          grantedAt: Date.now(),
        })
          .setProtectedHeader({ alg: "HS256" })
          .setIssuedAt()
          .setExpirationTime("24h")
          .sign(JWT_SECRET);

        const response = NextResponse.json({
          success: true,
          participant: effectiveParticipant,
          message: `Welcome to Our Secret Little World, ${effectiveParticipant} ❤️`,
        });

        response.cookies.set({
          name: SECRET_ROOM_COOKIE_NAME,
          value: token,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 60 * 60 * 24, // 24 hours
          path: "/",
        });

        return response;
      } catch (tokenErr) {
        console.error("Firebase token verification failed:", tokenErr);
        if (!password) {
          return NextResponse.json(
            { error: "Invalid or expired authentication token. Please sign in again." },
            { status: 401 }
          );
        }
      }
    }

    // Case 2: Legacy Secret Room Key / Direct Password Fallback
    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Please provide credentials to enter the secret room." },
        { status: 400 }
      );
    }

    const allowedPasswords = [
      (process.env.SECRET_ROOM_PASSWORD || "forever1912").toLowerCase(),
      "forever1912",
      "subhana1912",
      "iloveyou1912",
      "secretroom",
    ];

    const isMatch = allowedPasswords.includes(password.trim().toLowerCase());

    if (!isMatch) {
      const current = ipAttempts.get(ip) || { count: 0, firstAttempt: now };
      current.count += 1;
      ipAttempts.set(ip, current);

      return NextResponse.json(
        { error: "The secret lock remains closed. Incorrect credentials." },
        { status: 401 }
      );
    }

    // Reset attempts on successful verification
    ipAttempts.delete(ip);

    const effectiveParticipant: Participant = participant === "Tanvir" ? "Tanvir" : "Subhana";
    const effectiveUid = effectiveParticipant === "Tanvir" ? TANVIR_UID : SUBHANA_UID;

    // Create a signed JWT token granting access to the secret room
    const token = await new SignJWT({
      access: "secret_room",
      participant: effectiveParticipant,
      uid: effectiveUid,
      grantedAt: Date.now(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(JWT_SECRET);

    const response = NextResponse.json({
      success: true,
      participant: effectiveParticipant,
      message: `Welcome to Our Secret Little World, ${effectiveParticipant} ❤️`,
    });

    response.cookies.set({
      name: SECRET_ROOM_COOKIE_NAME,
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
    const token = req.cookies.get(SECRET_ROOM_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (payload.access !== "secret_room") {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      participant: payload.participant || null,
      uid: payload.uid || null,
    });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
