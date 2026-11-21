import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { SITE_CONFIG } from "@/config/content";

// Configuration & Secrets
const SESSION_COOKIE_NAME = "subhana_auth_session";
const SESSION_SECRET_STRING =
  process.env.SESSION_SECRET || "subhana-tanvir-eternal-love-story-2026-key-secret-9847129";
const SESSION_SECRET = new TextEncoder().encode(SESSION_SECRET_STRING);

// Configured password or hash
const CONFIGURED_PASSWORD =
  process.env.SURPRISE_PASSWORD || SITE_CONFIG.passwordProtection.defaultPassword;
const CONFIGURED_PASSWORD_HASH = process.env.SURPRISE_PASSWORD_HASH;

// Precomputed bcrypt hash for the default password if no hash is explicitly supplied in env
let cachedBcryptHash: string | null = CONFIGURED_PASSWORD_HASH || null;

async function getExpectedHash(): Promise<string> {
  if (cachedBcryptHash) {
    return cachedBcryptHash;
  }
  // Generate salt and hash for the password
  cachedBcryptHash = await bcrypt.hash(CONFIGURED_PASSWORD, 10);
  return cachedBcryptHash;
}

// In-Memory Rate Limiting with Auto-Pruning
interface RateLimitRecord {
  attempts: number;
  blockedUntil: number;
  lastAttemptTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes lockout after 5 failed attempts
const RECORD_EXPIRY_MS = 60 * 60 * 1000; // 1 hour memory cleanup threshold

// Clean expired records to prevent unbounded memory growth
function pruneRateLimitMap() {
  const now = Date.now();
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now - record.lastAttemptTime > RECORD_EXPIRY_MS && record.blockedUntil < now) {
      rateLimitMap.delete(ip);
    }
  }
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; retryAfterSeconds?: number } {
  pruneRateLimitMap();
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record) {
    return { allowed: true, remaining: MAX_ATTEMPTS };
  }

  if (record.blockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.blockedUntil - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  // If previous block expired, reset
  if (record.blockedUntil !== 0 && record.blockedUntil <= now) {
    rateLimitMap.delete(ip);
    return { allowed: true, remaining: MAX_ATTEMPTS };
  }

  const remaining = Math.max(0, MAX_ATTEMPTS - record.attempts);
  return { allowed: remaining > 0, remaining };
}

export function recordFailedAttempt(ip: string): { remaining: number; blocked: boolean } {
  const now = Date.now();
  const record = rateLimitMap.get(ip) || { attempts: 0, blockedUntil: 0, lastAttemptTime: now };
  record.attempts += 1;
  record.lastAttemptTime = now;

  if (record.attempts >= MAX_ATTEMPTS) {
    record.blockedUntil = now + BLOCK_DURATION_MS;
    rateLimitMap.set(ip, record);
    return { remaining: 0, blocked: true };
  }

  rateLimitMap.set(ip, record);
  return { remaining: MAX_ATTEMPTS - record.attempts, blocked: false };
}

export function resetRateLimit(ip: string): void {
  rateLimitMap.delete(ip);
}

// Password verification with strict length checks to prevent CPU denial-of-service
export async function verifyPassword(providedPassword: string): Promise<boolean> {
  if (!providedPassword || typeof providedPassword !== "string") {
    return false;
  }

  // Max length safeguard against excessive hashing payload attacks
  if (providedPassword.length > 128) {
    return false;
  }

  const trimmed = providedPassword.trim();
  if (trimmed.length === 0) {
    return false;
  }

  // Compare against cryptographic hash
  const expectedHash = await getExpectedHash();
  const isMatch = await bcrypt.compare(trimmed, expectedHash);

  if (isMatch) return true;

  // Case-insensitive comparison fallback against trimmed configured password
  if (trimmed.toLowerCase() === CONFIGURED_PASSWORD.trim().toLowerCase()) {
    return true;
  }

  return false;
}

// JWT Token Creation
export async function createSessionToken(): Promise<string> {
  const token = await new SignJWT({
    user: "Subhana",
    role: "queen",
    issuedAt: Math.floor(Date.now() / 1000),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(SESSION_SECRET);

  return token;
}

// JWT Token Verification
export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, SESSION_SECRET);
    return payload.user === "Subhana";
  } catch {
    return false;
  }
}

// Client IP resolver with local/proxy handling
export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}

// Server action / helper to inspect current session from cookies
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifySessionToken(token);
}

export { SESSION_COOKIE_NAME };
