import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  getDocs
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "fake-api-key",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
const db = getFirestore(app);
connectFirestoreEmulator(db, "127.0.0.1", 8080);

let passed = 0;
let failed = 0;

async function assertSuccess(name, promise) {
  try {
    await promise;
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name} -> Expected success but got error: ${err.message}`);
    failed++;
  }
}

async function assertDenied(name, promise) {
  try {
    await promise;
    console.error(`  FAIL: ${name} -> Expected permission denied but succeeded`);
    failed++;
  } catch (err) {
    if (
      err.code === "permission-denied" ||
      err.message.includes("permission") ||
      err.message.includes("Missing or insufficient permissions")
    ) {
      console.log(`  PASS: ${name}`);
      passed++;
    } else {
      console.error(`  FAIL: ${name} -> Expected permission-denied but got error: ${err.code || err.message}`);
      failed++;
    }
  }
}

async function getOrCreateUser(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  } catch {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user;
  }
}

async function ensureExactUsers() {
  process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
  const { initializeApp: initAdmin, getApps: getAdminApps } = await import("firebase-admin/app");
  const { getAuth: getAdminAuth } = await import("firebase-admin/auth");
  const adminApp = getAdminApps().length === 0 ? initAdmin({ projectId: "birthday-ed004" }) : getAdminApps()[0];
  const adminAuth = getAdminAuth(adminApp);

  async function ensureUser(uid, email, password, displayName) {
    try {
      const u = await adminAuth.getUserByEmail(email);
      if (u.uid !== uid) {
        await adminAuth.deleteUser(u.uid);
        await adminAuth.createUser({ uid, email, password, displayName });
      }
    } catch {
      try {
        await adminAuth.createUser({ uid, email, password, displayName });
      } catch {}
    }
  }

  await ensureUser("tgrgg6pBMVFqiNX4e8Y0nlleVSfO", "tanvir@subhana-sanctuary.love", "forever1912", "Tanvir");
  await ensureUser("xbT4rIKCeBlQ6ux9VcyI7jouS2Mp", "subhana@subhana-sanctuary.love", "subhana1912", "Subhana");
}

async function run() {
  console.log("=== FIRESTORE RULES HARDENED TEST SUITE (P0-5 & P0-6) ===");
  await ensureExactUsers();

  // Setup users
  const hostUser = await getOrCreateUser("host@test.com", "password123");
  const guestUser = await getOrCreateUser("guest@test.com", "password123");
  const intruderUser = await getOrCreateUser("intruder@test.com", "password123");

  console.log(`Users: host=${hostUser.uid}, guest=${guestUser.uid}, intruder=${intruderUser.uid}\n`);

  // -------------------------------------------------------------
  // 1. /users/{userId} Profile Privacy Tests (P0-5)
  // -------------------------------------------------------------
  console.log("--- 1. Users Collection Tests (P0-5: Profile Privacy & Field Lockdown) ---");
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");

  await assertSuccess(
    "Owner can create own profile",
    setDoc(doc(db, "users", hostUser.uid), {
      uid: hostUser.uid,
      displayName: "Host",
      role: "Tanvir"
    })
  );

  await assertDenied(
    "User cannot create someone else's profile",
    setDoc(doc(db, "users", guestUser.uid), {
      uid: guestUser.uid,
      displayName: "Guest",
      role: "Subhana"
    })
  );

  await assertSuccess(
    "Owner can update own non-privileged profile fields",
    updateDoc(doc(db, "users", hostUser.uid), {
      displayName: "Host Updated"
    })
  );

  await assertSuccess(
    "Owner can read own profile",
    getDoc(doc(db, "users", hostUser.uid))
  );

  // Cross-user reading strictly DENIED (P0-5)
  await signInWithEmailAndPassword(auth, "guest@test.com", "password123");
  await assertDenied(
    "Cross-user private profile read is DENIED",
    getDoc(doc(db, "users", hostUser.uid))
  );

  await signOut(auth);
  await assertDenied(
    "Unauthenticated user cannot read user profile",
    getDoc(doc(db, "users", hostUser.uid))
  );

  // Privileged fields modification & password writes strictly DENIED
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");
  await assertDenied(
    "Owner cannot modify privileged field 'role'",
    updateDoc(doc(db, "users", hostUser.uid), { role: "Subhana" })
  );

  await assertDenied(
    "Owner cannot modify privileged field 'isAuthorized'",
    updateDoc(doc(db, "users", hostUser.uid), { isAuthorized: true })
  );

  await assertDenied(
    "Owner cannot modify privileged field 'accountStatus'",
    updateDoc(doc(db, "users", hostUser.uid), { accountStatus: "suspended" })
  );

  await assertDenied(
    "Writing 'password' field to user document is strictly DENIED",
    updateDoc(doc(db, "users", hostUser.uid), { password: "plain_password_123" })
  );

  // -------------------------------------------------------------
  // 2. /rooms/{roomCode} Custom Rooms Tests
  // -------------------------------------------------------------
  console.log("\n--- 2. Custom Rooms Collection Tests (P0-6) ---");
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");

  const customRoomId = `room-test-${Date.now()}`;

  // Valid room creation by host
  await assertSuccess(
    "Host can create room with memberUids=[hostUid] and hostUid=hostUid",
    setDoc(doc(db, "rooms", customRoomId), {
      roomCode: customRoomId,
      roomId: customRoomId,
      hostUid: hostUser.uid,
      memberUids: [hostUser.uid],
      status: "PENDING"
    })
  );

  // Invalid room creation attempts
  const invalidRoom1 = `room-invalid1-${Date.now()}`;
  await assertDenied(
    "Host CANNOT create room setting another hostUid",
    setDoc(doc(db, "rooms", invalidRoom1), {
      roomCode: invalidRoom1,
      hostUid: guestUser.uid,
      memberUids: [hostUser.uid]
    })
  );

  const invalidRoom2 = `room-invalid2-${Date.now()}`;
  await assertDenied(
    "Host CANNOT create room with 2 memberUids immediately",
    setDoc(doc(db, "rooms", invalidRoom2), {
      roomCode: invalidRoom2,
      hostUid: hostUser.uid,
      memberUids: [hostUser.uid, guestUser.uid]
    })
  );

  // Fail-closed: Cannot create custom room without memberUids
  const invalidRoom3 = `room-invalid3-${Date.now()}`;
  await assertDenied(
    "Host CANNOT create custom room without memberUids (no fail-open)",
    setDoc(doc(db, "rooms", invalidRoom3), {
      roomCode: invalidRoom3,
      hostUid: hostUser.uid
    })
  );

  // Host updates room adding guestUid (capacity 2)
  await assertSuccess(
    "Host can update room to include guestUid (total 2 members)",
    updateDoc(doc(db, "rooms", customRoomId), {
      memberUids: [hostUser.uid, guestUser.uid],
      status: "ACTIVE"
    })
  );

  // Third participant cannot be added
  await assertDenied(
    "Cannot add third participant exceeding capacity 2",
    updateDoc(doc(db, "rooms", customRoomId), {
      memberUids: [hostUser.uid, guestUser.uid, intruderUser.uid]
    })
  );

  // hostUid cannot be changed
  await assertDenied(
    "hostUid is immutable once set",
    updateDoc(doc(db, "rooms", customRoomId), {
      hostUid: guestUser.uid
    })
  );

  // Test reads by members vs non-member
  await assertSuccess(
    "Host can read room",
    getDoc(doc(db, "rooms", customRoomId))
  );

  await signInWithEmailAndPassword(auth, "guest@test.com", "password123");
  await assertSuccess(
    "Guest (member) can read room",
    getDoc(doc(db, "rooms", customRoomId))
  );

  await assertSuccess(
    "Guest (member) can update room state",
    updateDoc(doc(db, "rooms", customRoomId), {
      version: 2
    })
  );

  await signInWithEmailAndPassword(auth, "intruder@test.com", "password123");
  await assertDenied(
    "Intruder (non-member) CANNOT read private room",
    getDoc(doc(db, "rooms", customRoomId))
  );

  await assertDenied(
    "Intruder (non-member) CANNOT update private room",
    updateDoc(doc(db, "rooms", customRoomId), {
      version: 3
    })
  );

  await assertDenied(
    "Room deletion is disabled",
    deleteDoc(doc(db, "rooms", customRoomId))
  );

  // -------------------------------------------------------------
  // 3. Subcollections Tests
  // -------------------------------------------------------------
  console.log("\n--- 3. Custom Room Subcollections Tests ---");

  // Intruder tries subcollections
  await assertDenied(
    "Intruder CANNOT post message in private room",
    addDoc(collection(db, "rooms", customRoomId, "messages"), {
      content: "intruder message",
      type: "text",
      timestamp: Date.now()
    })
  );

  await assertDenied(
    "Intruder CANNOT read messages in private room",
    getDocs(collection(db, "rooms", customRoomId, "messages"))
  );

  await assertDenied(
    "Intruder CANNOT post truth/dare in private room",
    addDoc(collection(db, "rooms", customRoomId, "truthDare"), {
      type: "truth",
      sender: "Tanvir",
      receiver: "Subhana",
      questionOrChallenge: "A question?",
      status: "pending",
      pointsAwarded: 10,
      timestamp: Date.now()
    })
  );

  await assertDenied(
    "Intruder CANNOT post points entry in private room",
    addDoc(collection(db, "rooms", customRoomId, "pointsLedger"), {
      participant: "Tanvir",
      pointsAdded: 100,
      reason: "Solved challenge",
      relatedEventId: "ev-1",
      timestamp: Date.now()
    })
  );

  // Non-existent room subcollection access strictly DENIED (P0-6: no fail-open)
  await assertDenied(
    "Intruder CANNOT access subcollection of non-existent room",
    addDoc(collection(db, "rooms", "ROOM-NON-EXISTENT-XYZ", "messages"), {
      content: "orphan message",
      type: "text",
      timestamp: Date.now()
    })
  );

  // Member performs subcollection operations
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");

  await assertSuccess(
    "Host (member) can post message in private room",
    addDoc(collection(db, "rooms", customRoomId, "messages"), {
      content: "Hello Subhana",
      type: "text",
      timestamp: Date.now()
    })
  );

  await assertSuccess(
    "Host (member) can read messages in private room",
    getDocs(collection(db, "rooms", customRoomId, "messages"))
  );

  await assertSuccess(
    "Host (member) can post truth/dare item",
    addDoc(collection(db, "rooms", customRoomId, "truthDare"), {
      type: "truth",
      sender: "Tanvir",
      receiver: "Subhana",
      questionOrChallenge: "What is your dream destination?",
      status: "pending",
      pointsAwarded: 50,
      timestamp: Date.now()
    })
  );

  await assertSuccess(
    "Host (member) can post points entry",
    addDoc(collection(db, "rooms", customRoomId, "pointsLedger"), {
      participant: "Subhana",
      pointsAdded: 50,
      reason: "Completed truth challenge",
      relatedEventId: "td-123",
      timestamp: Date.now()
    })
  );

  // -------------------------------------------------------------
  // 4. Legacy Room 'SUBHANA-FOREVER' Security Tests (P0-6)
  // -------------------------------------------------------------
  console.log("\n--- 4. Legacy Room 'SUBHANA-FOREVER' Security Tests (P0-6) ---");

  // Seed legacy 'SUBHANA-FOREVER' document without memberUids via admin REST
  const legacySeedRes = await fetch(
    "http://127.0.0.1:8080/v1/projects/birthday-ed004/databases/(default)/documents/rooms/SUBHANA-FOREVER",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer owner"
      },
      body: JSON.stringify({
        fields: {
          roomCode: { stringValue: "SUBHANA-FOREVER" },
          version: { integerValue: "1" }
        }
      })
    }
  );
  if (!legacySeedRes.ok) {
    console.warn("Could not seed SUBHANA-FOREVER room:", await legacySeedRes.text());
  }

  // Intruder negative tests on legacy room
  await signInWithEmailAndPassword(auth, "intruder@test.com", "password123");

  await assertDenied(
    "Intruder CANNOT read legacy 'SUBHANA-FOREVER' room",
    getDoc(doc(db, "rooms", "SUBHANA-FOREVER"))
  );

  await assertDenied(
    "Intruder CANNOT update legacy 'SUBHANA-FOREVER' room",
    updateDoc(doc(db, "rooms", "SUBHANA-FOREVER"), { version: 99 })
  );

  await assertDenied(
    "Intruder CANNOT post message in legacy 'SUBHANA-FOREVER' room",
    addDoc(collection(db, "rooms", "SUBHANA-FOREVER", "messages"), {
      content: "hacked legacy room",
      type: "text",
      timestamp: Date.now()
    })
  );

  await assertDenied(
    "Intruder CANNOT read messages in legacy 'SUBHANA-FOREVER' room",
    getDocs(collection(db, "rooms", "SUBHANA-FOREVER", "messages"))
  );

  await assertDenied(
    "Intruder CANNOT post truth/dare in legacy 'SUBHANA-FOREVER' room",
    addDoc(collection(db, "rooms", "SUBHANA-FOREVER", "truthDare"), {
      type: "truth",
      sender: "Tanvir",
      receiver: "Subhana",
      questionOrChallenge: "Malicious challenge",
      status: "pending",
      pointsAwarded: 10,
      timestamp: Date.now()
    })
  );

  // Tanvir (authorized legacy user 'tgrgg6pBMVFqiNX4e8Y0nlleVSfO') positive tests
  await signInWithEmailAndPassword(auth, "tanvir@subhana-sanctuary.love", "forever1912");

  await assertSuccess(
    "Tanvir (authorized UID) can read legacy 'SUBHANA-FOREVER' room",
    getDoc(doc(db, "rooms", "SUBHANA-FOREVER"))
  );

  await assertSuccess(
    "Tanvir (authorized UID) can update legacy 'SUBHANA-FOREVER' room",
    updateDoc(doc(db, "rooms", "SUBHANA-FOREVER"), { version: 2 })
  );

  await assertSuccess(
    "Tanvir (authorized UID) can post message in legacy 'SUBHANA-FOREVER' room",
    addDoc(collection(db, "rooms", "SUBHANA-FOREVER", "messages"), {
      content: "Hello Subhana forever ❤️",
      type: "text",
      timestamp: Date.now()
    })
  );

  // Subhana (authorized legacy user 'xbT4rIKCeBlQ6ux9VcyI7jouS2Mp') positive tests
  await signInWithEmailAndPassword(auth, "subhana@subhana-sanctuary.love", "subhana1912");

  await assertSuccess(
    "Subhana (authorized UID) can read legacy 'SUBHANA-FOREVER' room",
    getDoc(doc(db, "rooms", "SUBHANA-FOREVER"))
  );

  await assertSuccess(
    "Subhana (authorized UID) can read messages in legacy 'SUBHANA-FOREVER' room",
    getDocs(collection(db, "rooms", "SUBHANA-FOREVER", "messages"))
  );

  // -------------------------------------------------------------
  // 5. /invitations/{invitationId} Tests
  // -------------------------------------------------------------
  console.log("\n--- 5. Invitations Collection Tests ---");

  const invId = `inv-test-${Date.now()}`;

  // Direct client creation must be denied
  await assertDenied(
    "Direct client invitation create is DENIED",
    setDoc(doc(db, "invitations", invId), {
      invitationId: invId,
      roomId: customRoomId,
      roomCode: customRoomId,
      hostUid: hostUser.uid,
      hostRole: "Tanvir",
      expectedGuestRole: "Subhana",
      codeHash: "hash123",
      createdAt: Date.now(),
      expiresAt: Date.now() + 100000,
      status: "PENDING",
      failedAttempts: 0
    })
  );

  // Seed invitation via emulator REST using admin bearer token
  const seedRes = await fetch(
    `http://127.0.0.1:8080/v1/projects/birthday-ed004/databases/(default)/documents/invitations/${invId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer owner"
      },
      body: JSON.stringify({
        fields: {
          invitationId: { stringValue: invId },
          hostUid: { stringValue: hostUser.uid },
          guestUid: { stringValue: guestUser.uid },
          status: { stringValue: "PENDING" }
        }
      })
    }
  );
  if (!seedRes.ok) {
    console.warn("Could not seed invitation via emulator REST:", await seedRes.text());
  }

  // Host reads invitation
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");
  await assertSuccess(
    "Host can read invitation",
    getDoc(doc(db, "invitations", invId))
  );

  // Guest reads invitation
  await signInWithEmailAndPassword(auth, "guest@test.com", "password123");
  await assertSuccess(
    "Assigned guest can read invitation",
    getDoc(doc(db, "invitations", invId))
  );

  // Intruder reads invitation
  await signInWithEmailAndPassword(auth, "intruder@test.com", "password123");
  await assertDenied(
    "Intruder CANNOT read invitation",
    getDoc(doc(db, "invitations", invId))
  );

  // Unauthenticated reads invitation
  await signOut(auth);
  await assertDenied(
    "Unauthenticated user CANNOT read invitation",
    getDoc(doc(db, "invitations", invId))
  );

  // Direct client update & delete denied
  await signInWithEmailAndPassword(auth, "host@test.com", "password123");
  await assertDenied(
    "Direct client invitation update is DENIED",
    updateDoc(doc(db, "invitations", invId), { status: "ACCEPTED" })
  );

  await assertDenied(
    "Direct client invitation delete is DENIED",
    deleteDoc(doc(db, "invitations", invId))
  );

  // -------------------------------------------------------------
  // 6. Global Default Deny Tests
  // -------------------------------------------------------------
  console.log("\n--- 6. Global Default Deny Tests ---");
  await assertDenied(
    "Arbitrary collection write is DENIED",
    setDoc(doc(db, "admin_secrets", "sec-1"), { secret: "123" })
  );

  await assertDenied(
    "Arbitrary collection read is DENIED",
    getDoc(doc(db, "admin_secrets", "sec-1"))
  );

  console.log("\n==================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

run().catch((e) => {
  console.error("FATAL ERROR IN TEST SUITE:", e);
  process.exit(1);
});
