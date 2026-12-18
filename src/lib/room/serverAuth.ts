import { NextRequest } from "next/server";
import { jwtVerify, createRemoteJWKSet, decodeProtectedHeader, decodeJwt } from "jose";
import { Participant } from "@/types/secretRoom";

// Standardized session cookie name across all endpoints
export const SECRET_ROOM_COOKIE_NAME = "subhana_secret_room_auth";

// Exact server-side allowlist of authorized Firebase UIDs
export const TANVIR_UID = process.env.TANVIR_UID || "65lFR9RObmgWuNWvgbhEr77ZiZY2";
export const SUBHANA_UID = process.env.SUBHANA_UID || "bTNpWrwb56OZDvcsXqWfniUmBIf1";

const TANVIR_EMAILS = [
  "tanvir@subhana-sanctuary.love",
  "tanvir2009@birthday-sanctuary.love",
  "tanvir2009@gmail.com",
  process.env.NEXT_PUBLIC_TANVIR_AUTH_EMAIL?.toLowerCase(),
].filter(Boolean) as string[];

const SUBHANA_EMAILS = [
  "subhana@subhana-sanctuary.love",
  "subhana2009@birthday-sanctuary.love",
  "subhana2009@gmail.com",
  process.env.NEXT_PUBLIC_SUBHANA_AUTH_EMAIL?.toLowerCase(),
].filter(Boolean) as string[];

export function isTanvirIdentity(uid: string, email?: string): boolean {
  if (uid === TANVIR_UID) return true;
  if (email) {
    const cleanEmail = email.toLowerCase().trim();
    return TANVIR_EMAILS.includes(cleanEmail) && uid === TANVIR_UID;
  }
  return false;
}

export function isSubhanaIdentity(uid: string, email?: string): boolean {
  if (uid === SUBHANA_UID) return true;
  if (email) {
    const cleanEmail = email.toLowerCase().trim();
    return SUBHANA_EMAILS.includes(cleanEmail) && uid === SUBHANA_UID;
  }
  return false;
}

export const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "subhana_secret_room_key_2026_forever_love"
);

const FIREBASE_PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "birthday-ed004";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

export interface AuthenticatedMember {
  participant: Participant;
  uid: string;
  email?: string;
}

/**
 * Verifies Firebase ID token with cryptographic signature validation.
 * Eliminates JWT alg 'none' bypass: Production strictly rejects unsigned JWTs.
 */
export async function verifyFirebaseIdToken(token: string) {
  const header = decodeProtectedHeader(token);

  // Strict Emulator-only check: ONLY permit alg: none if running in a locally configured test emulator
  const isLocalEmulator =
    process.env.NODE_ENV !== "production" &&
    (Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST) ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true" ||
      process.env.USE_FIREBASE_EMULATOR === "true");

  if (header.alg === "none") {
    if (!isLocalEmulator) {
      throw new Error("Rejected unsigned JWT: alg 'none' is strictly forbidden in production.");
    }
    return decodeJwt(token);
  }

  // Cryptographic signature, issuer, audience, and expiration verification
  const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
  });
  return payload;
}

/**
 * Strict server-side member authentication:
 * Verifies caller using exact Firebase UID allowlist (Tanvir & Subhana only).
 * Rejects email-prefix matching, display-name substring matching, and forged tokens.
 */
export async function authenticateRequest(
  req: NextRequest,
  explicitToken?: string
): Promise<AuthenticatedMember | null> {
  // Option 1: Explicit ID token in body or Bearer header
  let token = explicitToken;
  if (!token) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
  }

  if (token) {
    try {
      const payload = await verifyFirebaseIdToken(token);
      const uid = (payload.sub as string) || (payload.user_id as string) || "";
      const email = ((payload.email as string) || "").toLowerCase();

      // Exact server allowlist validation
      let participant: Participant | null = null;
      if (isTanvirIdentity(uid, email)) {
        participant = "Tanvir";
      } else if (isSubhanaIdentity(uid, email)) {
        participant = "Subhana";
      }

      // Reject unknown UIDs immediately
      if (!participant) {
        return null;
      }

      return {
        participant,
        uid,
        email,
      };
    } catch (err) {
      console.warn("Firebase ID token verification failed:", err);
    }
  }

  // Option 2: Session cookie using standardized cookie name
  const sessionCookie = req.cookies.get(SECRET_ROOM_COOKIE_NAME)?.value;
  if (sessionCookie) {
    try {
      const { payload } = await jwtVerify(sessionCookie, JWT_SECRET);
      if (payload.access === "secret_room") {
        const uid = payload.uid as string;
        let participant: Participant | null = null;
        if (uid === TANVIR_UID || payload.participant === "Tanvir") {
          participant = "Tanvir";
        } else if (uid === SUBHANA_UID || payload.participant === "Subhana") {
          participant = "Subhana";
        }

        if (participant) {
          const canonicalUid = participant === "Tanvir" ? TANVIR_UID : SUBHANA_UID;
          return {
            participant,
            uid: canonicalUid,
            email: participant === "Tanvir" ? "tanvir@subhana-sanctuary.love" : "subhana@subhana-sanctuary.love",
          };
        }
      }
    } catch (err) {
      console.warn("Session cookie verification failed:", err);
    }
  }

  return null;
}
