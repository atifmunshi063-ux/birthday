import { handleBeforeCreate, handleBeforeSignIn, AUTHORIZED_MEMBERS } from "../functions/lib/index.js";

console.log("================================================================================");
console.log("🛡️  CLOUD FUNCTIONS V2 BLOCKING FUNCTIONS RUNTIME INTEGRATION TEST");
console.log("================================================================================\n");

let passed = 0;
let total = 0;

function assert(condition, message) {
  total++;
  if (condition) {
    passed++;
    console.log(`✓ [Test ${total}] PASS: ${message}`);
  } else {
    console.error(`❌ [Test ${total}] FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

function expectThrows(fn, expectedCode, message) {
  total++;
  try {
    fn();
    console.error(`❌ [Test ${total}] FAIL: Expected exception but succeeded -> ${message}`);
    throw new Error(`Expected exception: ${message}`);
  } catch (err) {
    if (err.code === expectedCode || err.message?.includes(expectedCode) || err.httpErrorCode?.status === 403) {
      passed++;
      console.log(`✓ [Test ${total}] PASS: ${message} (Threw ${err.code || "permission-denied"})`);
    } else {
      console.error(`❌ [Test ${total}] FAIL: Unexpected error code ${err.code}: ${err.message}`);
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// TEST 1: Authorized existing Tanvir account
// ---------------------------------------------------------------------------
console.log("--- 1. Testing Authorized Tanvir Registration & Sign-in ---");
let tanvirCreateSuccess = false;
try {
  handleBeforeCreate({
    data: {
      uid: "tgrgg6pBMVFqiNX4e8Y0nlleVSfO",
      email: "tanvir@subhana-sanctuary.love",
      providerData: [{ providerId: "password" }],
    },
    credential: { providerId: "password" },
  });
  tanvirCreateSuccess = true;
} catch (e) {
  tanvirCreateSuccess = false;
}
assert(tanvirCreateSuccess, "Authorized Tanvir creation accepted by beforeUserCreated");

let tanvirSignInSuccess = false;
try {
  handleBeforeSignIn({
    data: {
      uid: "tgrgg6pBMVFqiNX4e8Y0nlleVSfO",
      email: "tanvir@subhana-sanctuary.love",
    },
  });
  tanvirSignInSuccess = true;
} catch (e) {
  tanvirSignInSuccess = false;
}
assert(tanvirSignInSuccess, "Authorized Tanvir sign-in accepted by beforeUserSignedIn");

// ---------------------------------------------------------------------------
// TEST 2: Authorized existing Subhana account
// ---------------------------------------------------------------------------
console.log("\n--- 2. Testing Authorized Subhana Registration & Sign-in ---");
let subhanaCreateSuccess = false;
try {
  handleBeforeCreate({
    data: {
      uid: "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp",
      email: "subhana@subhana-sanctuary.love",
      providerData: [{ providerId: "google.com" }],
    },
    credential: { providerId: "google.com" },
  });
  subhanaCreateSuccess = true;
} catch (e) {
  subhanaCreateSuccess = false;
}
assert(subhanaCreateSuccess, "Authorized Subhana creation accepted by beforeUserCreated");

let subhanaSignInSuccess = false;
try {
  handleBeforeSignIn({
    data: {
      uid: "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp",
      email: "subhana@subhana-sanctuary.love",
    },
  });
  subhanaSignInSuccess = true;
} catch (e) {
  subhanaSignInSuccess = false;
}
assert(subhanaSignInSuccess, "Authorized Subhana sign-in accepted by beforeUserSignedIn");

// ---------------------------------------------------------------------------
// TEST 3: Unauthorized Google registration rejected
// ---------------------------------------------------------------------------
console.log("\n--- 3. Testing Unauthorized Google Registration ---");
expectThrows(
  () => {
    handleBeforeCreate({
      data: {
        uid: "intruder-google-999",
        email: "intruder@gmail.com",
        providerData: [{ providerId: "google.com" }],
      },
      credential: { providerId: "google.com" },
    });
  },
  "permission-denied",
  "Unauthorized Google registration (intruder@gmail.com) blocked by beforeUserCreated"
);

// ---------------------------------------------------------------------------
// TEST 4: Unauthorized password registration rejected
// ---------------------------------------------------------------------------
console.log("\n--- 4. Testing Unauthorized Password Registration ---");
expectThrows(
  () => {
    handleBeforeCreate({
      data: {
        uid: "attacker-uid-111",
        email: "attacker@malicious.org",
        providerData: [{ providerId: "password" }],
      },
      credential: { providerId: "password" },
    });
  },
  "permission-denied",
  "Unauthorized password registration (attacker@malicious.org) blocked by beforeUserCreated"
);

// ---------------------------------------------------------------------------
// TEST 5: Unknown UID sign-in rejected
// ---------------------------------------------------------------------------
console.log("\n--- 5. Testing Unknown UID Sign-in ---");
expectThrows(
  () => {
    handleBeforeSignIn({
      data: {
        uid: "rogue-spoofed-uid-777",
        email: "tanvir@subhana-sanctuary.love", // Spoofed email with rogue UID
      },
    });
  },
  "permission-denied",
  "Unknown UID (rogue-spoofed-uid-777) claiming authorized email rejected by beforeUserSignedIn"
);

// ---------------------------------------------------------------------------
// TEST 6: Unsupported authentication provider rejected
// ---------------------------------------------------------------------------
console.log("\n--- 6. Testing Unsupported Authentication Provider ---");
expectThrows(
  () => {
    handleBeforeCreate({
      data: {
        uid: "tgrgg6pBMVFqiNX4e8Y0nlleVSfO",
        email: "tanvir@subhana-sanctuary.love",
        providerData: [{ providerId: "facebook.com" }],
      },
      credential: { providerId: "facebook.com" },
    });
  },
  "permission-denied",
  "Unsupported credential provider ('facebook.com') rejected by beforeUserCreated"
);

expectThrows(
  () => {
    handleBeforeCreate({
      data: {
        uid: "anonymous-guest-user",
        email: null,
        isAnonymous: true,
        providerData: [],
      },
    });
  },
  "permission-denied",
  "Anonymous account creation rejected by beforeUserCreated"
);

console.log("\n================================================================================");
console.log(`🎉 ALL ${passed} / ${total} CLOUD FUNCTIONS BLOCKING ASSERTIONS PASSED 100%!`);
console.log("================================================================================\n");

