/**
 * Phase 2.3 Session Cookie Lifecycle and Consistency Test
 * Verifies single authoritative cookie name "subhana_secret_room_auth"
 * Tests: Login, Session Verification, Refresh/Restoration, Logout, Multiplayer Stream & Action
 */

import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

const BASE_URL = process.env.TEST_URL || "http://localhost:3000";
const AUTHORITATIVE_COOKIE_NAME = "subhana_secret_room_auth";
const DEPRECATED_COOKIE_NAME = "secret_room_session";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

async function getOrCreateToken(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return await cred.user.getIdToken();
  } catch (err) {
    if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
      const newCred = await createUserWithEmailAndPassword(auth, email, password);
      return await newCred.user.getIdToken();
    }
    throw err;
  }
}

async function runSessionCookieLifecycleTests() {
  console.log("================================================================================");
  console.log("🍪 PHASE 2.3: SESSION COOKIE LIFECYCLE & CONSISTENCY TEST");
  console.log(`Authoritative Cookie Name: ${AUTHORITATIVE_COOKIE_NAME}`);
  console.log("================================================================================\n");

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ [Test ${total}] PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ [Test ${total}] FAIL: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  // 1. Verify Unauthenticated Request returns authenticated: false
  console.log("--- 1. Testing Unauthenticated Request ---");
  const unauthVerify = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "GET",
  });
  const unauthData = await unauthVerify.json();
  assert(
    unauthVerify.status === 200 && unauthData.authenticated === false,
    `GET /api/secret-room/verify returns authenticated: false when no cookie is present`
  );

  // 2. Fetch authentic emulator ID token for Subhana
  console.log("\n--- 2. Fetching Authenticated Token for Subhana ---");
  const subhanaToken = await getOrCreateToken("subhana@subhana-sanctuary.love", "subhana1912");
  assert(Boolean(subhanaToken), `Successfully obtained Firebase ID token for Subhana`);

  // 3. Test POST /api/secret-room/verify (Login / Token exchange)
  console.log("\n--- 3. Testing Login and Cookie Setting ---");
  const loginRes = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: subhanaToken }),
  });
  const loginData = await loginRes.json();

  assert(loginRes.status === 200 && loginData.success === true, `POST /api/secret-room/verify succeeds with status 200`);
  assert(loginData.participant === "Subhana", `Login resolves participant as Subhana`);

  const setCookieHeader = loginRes.headers.get("set-cookie") || "";

  assert(
    setCookieHeader.includes(AUTHORITATIVE_COOKIE_NAME),
    `Set-Cookie header contains authoritative name: "${AUTHORITATIVE_COOKIE_NAME}"`
  );

  assert(
    !setCookieHeader.includes(DEPRECATED_COOKIE_NAME),
    `Set-Cookie header does NOT contain deprecated name: "${DEPRECATED_COOKIE_NAME}"`
  );

  assert(
    setCookieHeader.toLowerCase().includes("httponly"),
    `Authoritative session cookie is HttpOnly`
  );

  assert(
    setCookieHeader.toLowerCase().includes("samesite=strict"),
    `Authoritative session cookie enforces SameSite=Strict`
  );

  assert(
    setCookieHeader.includes("Path=/") || setCookieHeader.includes("path=/"),
    `Authoritative session cookie sets Path=/`
  );

  // Extract session token value from set-cookie
  const match = setCookieHeader.match(new RegExp(`${AUTHORITATIVE_COOKIE_NAME}=([^;]+)`));
  const sessionToken = match ? match[1] : null;
  assert(Boolean(sessionToken), `Successfully extracted session cookie value from Set-Cookie header`);

  // 4. Session Verification & Restoration (GET /api/secret-room/verify)
  console.log("\n--- 4. Testing Session Restoration & Verification ---");
  const authVerifyRes = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "GET",
    headers: {
      Cookie: `${AUTHORITATIVE_COOKIE_NAME}=${sessionToken}`,
    },
  });
  const authVerifyData = await authVerifyRes.json();

  assert(
    authVerifyRes.status === 200 && authVerifyData.authenticated === true,
    `GET /api/secret-room/verify succeeds with 200 and authenticated=true`
  );

  assert(
    authVerifyData.participant === "Subhana",
    `Session restoration resolves authorized participant identity (Subhana)`
  );

  assert(
    authVerifyData.uid === "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp",
    `Session restoration resolves exact authorized UID (xbT4rIKCeBlQ6ux9VcyI7jouS2Mp)`
  );

  // 5. Test Deprecated Cookie Name Rejection
  console.log("\n--- 5. Testing Rejection of Deprecated Cookie Name ---");
  const deprecatedCookieRes = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "GET",
    headers: {
      Cookie: `${DEPRECATED_COOKIE_NAME}=${sessionToken}`,
    },
  });
  const deprecatedData = await deprecatedCookieRes.json();

  assert(
    deprecatedData.authenticated === false,
    `Deprecated cookie name "${DEPRECATED_COOKIE_NAME}" is ignored and returns authenticated=false`
  );

  // 6. Test Multiplayer Stream Authentication
  console.log("\n--- 6. Testing Multiplayer Stream Authentication ---");
  const streamUnauth = await fetch(`${BASE_URL}/api/multiplayer/stream?room=SUBHANA-FOREVER`, {
    method: "GET",
  });
  assert(
    streamUnauth.status === 401,
    `GET /api/multiplayer/stream returns 401 when no authoritative cookie present`
  );

  // 7. Test Multiplayer Action Authentication
  console.log("\n--- 7. Testing Multiplayer Action Authentication ---");
  const actionUnauth = await fetch(`${BASE_URL}/api/multiplayer/action?room=SUBHANA-FOREVER`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: { type: "PING" } }),
  });
  assert(
    actionUnauth.status === 401,
    `POST /api/multiplayer/action returns 401 when no authoritative cookie present`
  );

  const actionAuth = await fetch(`${BASE_URL}/api/multiplayer/action?room=SUBHANA-FOREVER`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `${AUTHORITATIVE_COOKIE_NAME}=${sessionToken}`,
    },
    body: JSON.stringify({ action: { type: "PING" } }),
  });
  assert(
    actionAuth.status === 200,
    `POST /api/multiplayer/action succeeds with 200 when authoritative cookie present`
  );

  // 8. Test Logout and Cookie Clearing
  console.log("\n--- 8. Testing Logout and Cookie Expiration ---");
  const logoutRes = await fetch(`${BASE_URL}/api/secret-room/logout`, {
    method: "POST",
    headers: {
      Cookie: `${AUTHORITATIVE_COOKIE_NAME}=${sessionToken}`,
    },
  });

  assert(logoutRes.status === 200, `POST /api/secret-room/logout returns 200`);

  const logoutCookieHeader = logoutRes.headers.get("set-cookie") || "";

  assert(
    logoutCookieHeader.includes(AUTHORITATIVE_COOKIE_NAME),
    `Logout Set-Cookie targets authoritative cookie "${AUTHORITATIVE_COOKIE_NAME}"`
  );

  assert(
    logoutCookieHeader.includes("Max-Age=0") || logoutCookieHeader.includes("max-age=0") || logoutCookieHeader.includes("expires="),
    `Logout Set-Cookie expires/clears the cookie immediately (Max-Age=0)`
  );

  // 9. Verify Post-Logout Session Restoration Fails
  console.log("\n--- 9. Testing Post-Logout Access ---");
  const postLogoutVerify = await fetch(`${BASE_URL}/api/secret-room/verify`, {
    method: "GET",
    headers: {
      Cookie: `${AUTHORITATIVE_COOKIE_NAME}=`,
    },
  });
  const postLogoutData = await postLogoutVerify.json();

  assert(
    postLogoutData.authenticated === false,
    `GET /api/secret-room/verify returns authenticated=false after cookie cleared`
  );

  console.log("\n================================================================================");
  console.log(`🎉 ALL ${passed} / ${total} SESSION COOKIE ASSERTIONS PASSED 100%!`);
  console.log("================================================================================");
  process.exit(0);
}

runSessionCookieLifecycleTests().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
