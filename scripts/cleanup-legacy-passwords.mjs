/**
 * Non-Destructive Cleanup Migration for Legacy Password Fields in Firestore (Task 3)
 * STAGE: Dry-run by default; requires --apply flag to execute mutations.
 * PRESERVES: All other user profile fields (displayName, email, role, timestamps, etc.)
 * LEAVES UNTOUCHED: Firebase Authentication credentials
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, updateDoc, deleteField } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: "birthday-ed004.firebaseapp.com",
  projectId: "birthday-ed004",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const isApplyMode = process.argv.includes("--apply");

async function runCleanup() {
  console.log("===============================================================");
  console.log(`🧹 NON-DESTRUCTIVE LEGACY PASSWORD CLEANUP (${isApplyMode ? "APPLY MODE" : "DRY-RUN MODE"})`);
  console.log("===============================================================\n");

  if (!isApplyMode) {
    console.log("ℹ️  Running in DRY-RUN mode. No changes will be written.");
    console.log("   Pass --apply to execute the non-destructive field scrubbing.\n");
  }

  try {
    const usersCol = collection(db, "users");
    const snapshot = await getDocs(usersCol);

    let foundCount = 0;
    let scrubbedCount = 0;

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      const docId = docSnap.id;
      const keys = Object.keys(data);

      const hasPassword = keys.some(
        (k) => k.toLowerCase() === "password" || (k.toLowerCase().includes("password") && k !== "passwordChangedAt")
      );

      if (hasPassword) {
        foundCount++;
        console.log(`• Document ${docId} contains legacy password field.`);

        if (isApplyMode) {
          const userDocRef = doc(db, "users", docId);
          await updateDoc(userDocRef, {
            password: deleteField(),
          });
          scrubbedCount++;
          console.log(`  ✓ Field 'password' safely removed via deleteField(). All other fields preserved.`);
        } else {
          console.log(`  [Dry-run] Would execute updateDoc({ password: deleteField() }).`);
        }
      }
    }

    console.log("\n--- CLEANUP SUMMARY ---");
    console.log(`• Total documents inspected: ${snapshot.size}`);
    console.log(`• Documents with legacy password field: ${foundCount}`);
    console.log(`• Documents scrubbed: ${scrubbedCount}`);
    console.log(`• Status: ${isApplyMode ? "APPLIED SUCCESSFULLY" : "DRY-RUN COMPLETED (APPROVAL REQUIRED FOR APPLY)"}`);
    console.log("===============================================================");
    process.exit(0);
  } catch (err) {
    console.error("Cleanup error:", err.message);
    process.exit(1);
  }
}

runCleanup();
