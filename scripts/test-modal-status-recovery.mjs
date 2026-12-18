/**
 * Test Suite: Modal Reopen Invitation Code Recovery & Host Error Verification
 * Tests:
 * 1. Tanvir creates invitation -> code is returned.
 * 2. Tanvir calls /api/secret-room/invite/status -> pending code is restored.
 * 3. Subhana or intruder calls /api/secret-room/invite/status -> code is NOT returned (confidential).
 * 4. Revocation clears active code from status recovery.
 */

import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword } from "firebase/auth";

const BASE_URL = process.env.TEST_URL || "http://localhost:3000";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

async function runRecoveryTests() {
  console.log("================================================================================");
  console.log("🔄 MODAL REOPEN & STATUS CODE RECOVERY TEST SUITE");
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

  // 1. Authenticate Tanvir and Subhana
  const tanvirCred = await signInWithEmailAndPassword(auth, "tanvir@subhana-sanctuary.love", "forever1912");
  const tanvirToken = await tanvirCred.user.getIdToken();

  const subhanaCred = await signInWithEmailAndPassword(auth, "subhana@subhana-sanctuary.love", "subhana1912");
  const subhanaToken = await subhanaCred.user.getIdToken();

  // 2. Tanvir creates a new invitation
  console.log("--- 1. Tanvir creates invitation ---");
  const createRes = await fetch(`${BASE_URL}/api/secret-room/invite/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({ idToken: tanvirToken }),
  });
  const createData = await createRes.json();
  assert(createRes.status === 200 && createData.success === true, "Invitation created successfully");
  const generatedCode = createData.code;
  const invitationId = createData.invitationId;
  assert(Boolean(generatedCode && generatedCode.startsWith("SR-")), `Valid code generated: ${generatedCode}`);

  // 3. Tanvir simulates reopening the modal (calls status endpoint)
  console.log("\n--- 2. Tanvir calls status endpoint on modal reopen ---");
  const statusResTanvir = await fetch(`${BASE_URL}/api/secret-room/invite/status?invitationId=${invitationId}`, {
    headers: { Authorization: `Bearer ${tanvirToken}` },
  });
  const statusDataTanvir = await statusResTanvir.json();
  assert(statusResTanvir.status === 200 && statusDataTanvir.success === true, "Status query succeeded for Tanvir");
  assert(
    statusDataTanvir.invitation.code === generatedCode,
    `Active code successfully restored for Host Tanvir: "${statusDataTanvir.invitation.code}"`
  );

  // 4. Subhana checks status endpoint -> code must NOT be leaked
  console.log("\n--- 3. Subhana checks status endpoint (Code Confidentiality) ---");
  const statusResSubhana = await fetch(`${BASE_URL}/api/secret-room/invite/status?invitationId=${invitationId}`, {
    headers: { Authorization: `Bearer ${subhanaToken}` },
  });
  const statusDataSubhana = await statusResSubhana.json();
  assert(statusResSubhana.status === 200 && statusDataSubhana.success === true, "Status query succeeded for Subhana");
  assert(
    statusDataSubhana.invitation.code === undefined,
    "Code is strictly omitted from Subhana's response (prevents leakage)"
  );

  // 5. Host revokes invitation
  console.log("\n--- 4. Tanvir revokes invitation ---");
  const revokeRes = await fetch(`${BASE_URL}/api/secret-room/invite/revoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tanvirToken}`,
    },
    body: JSON.stringify({ invitationId, idToken: tanvirToken }),
  });
  assert(revokeRes.status === 200, "Invitation revoked successfully");

  // 6. Post-revocation status query -> code is purged
  const postRevokeStatus = await fetch(`${BASE_URL}/api/secret-room/invite/status?invitationId=${invitationId}`, {
    headers: { Authorization: `Bearer ${tanvirToken}` },
  });
  const postRevokeData = await postRevokeStatus.json();
  assert(
    postRevokeData.invitation.code === undefined,
    "Active code is purged after revocation"
  );

  console.log("\n================================================================================");
  console.log(`🎉 ALL ${passed} / ${total} MODAL REOPEN & CODE RECOVERY ASSERTIONS PASSED!`);
  console.log("================================================================================");
  process.exit(0);
}

runRecoveryTests().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});

