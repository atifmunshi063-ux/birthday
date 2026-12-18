/**
 * Safe, Read-Only Audit of Firestore User Documents for Legacy Password Fields (Task 3)
 * STAGE: Read-Only Audit (DO NOT PRINT OR EXPORT PASSWORD CONTENTS)
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const TANVIR_UID = "tgrgg6pBMVFqiNX4e8Y0nlleVSfO";
const SUBHANA_UID = "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp";

async function runAudit() {
  console.log("===============================================================");
  console.log("🔍 READ-ONLY HISTORICAL PASSWORD AUDIT (FIRESTORE /users)");
  console.log("===============================================================\n");

  try {
    const usersCol = collection(db, "users");
    const snapshot = await getDocs(usersCol);

    const totalDocs = snapshot.size;
    console.log(`Audited Collection: /users`);
    console.log(`Total User Documents Discovered: ${totalDocs}\n`);

    let legacyPasswordCount = 0;
    let tanvirHasLegacyPassword = false;
    let subhanaHasLegacyPassword = false;
    const documentsWithLegacyField = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const docId = docSnap.id;
      const keys = Object.keys(data);

      const hasPassword = keys.some(
        (k) => k.toLowerCase() === "password" || (k.toLowerCase().includes("password") && k !== "passwordChangedAt")
      );

      if (hasPassword) {
        legacyPasswordCount++;
        documentsWithLegacyField.push({
          uid: docId,
          role: data.role || "unknown",
          fieldFound: "password (content redacted)",
        });

        if (docId === TANVIR_UID) tanvirHasLegacyPassword = true;
        if (docId === SUBHANA_UID) subhanaHasLegacyPassword = true;
      }
    });

    console.log("--- AUDIT RESULTS ---");
    console.log(`• Total documents checked: ${totalDocs}`);
    console.log(`• Documents containing legacy password field: ${legacyPasswordCount}`);
    console.log(`• Tanvir (${TANVIR_UID}) legacy password present: ${tanvirHasLegacyPassword ? "YES (Needs cleanup)" : "NO (Clean)"}`);
    console.log(`• Subhana (${SUBHANA_UID}) legacy password present: ${subhanaHasLegacyPassword ? "YES (Needs cleanup)" : "NO (Clean)"}`);
    console.log(`• Credential storage fully decoupled: ${legacyPasswordCount === 0 ? "YES" : "IN PROGRESS"}`);
    console.log(`• Cleanup migration required: ${legacyPasswordCount > 0 ? "YES" : "NO"}\n`);

    if (legacyPasswordCount > 0) {
      console.log("Affected Document IDs (values redacted):");
      documentsWithLegacyField.forEach((d) => console.log(`  - UID: ${d.uid} (Role: ${d.role})`));
    } else {
      console.log("✓ Zero documents contain plaintext passwords. All documents clean.");
    }

    console.log("\n===============================================================");
    process.exit(0);
  } catch (err) {
    console.error("Audit error (Firestore access / connection):", err.message);
    process.exit(1);
  }
}

runAudit();
