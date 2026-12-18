/**
 * Seed Canonical Users into Firebase Auth Emulator
 * Ensures Tanvir and Subhana have their exact canonical UIDs in the emulator.
 */

import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

if (!process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
}

const TANVIR_UID = "tgrgg6pBMVFqiNX4e8Y0nlleVSfO";
const SUBHANA_UID = "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp";

const app = getApps().length === 0 ? initializeApp({ projectId: "birthday-ed004" }) : getApp();
const auth = getAuth(app);

async function seedUser(uid, email, password, displayName) {
  try {
    const existing = await auth.getUser(uid);
    console.log(`✓ User ${displayName} (${uid}) already exists in Auth emulator.`);
    return existing;
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      const created = await auth.createUser({
        uid,
        email,
        password,
        displayName,
      });
      console.log(`✓ Successfully seeded ${displayName} (${uid}) into Auth emulator.`);
      return created;
    }
    throw err;
  }
}

async function main() {
  console.log("Seeding canonical users into Firebase Auth Emulator (127.0.0.1:9099)...");
  await seedUser(TANVIR_UID, "tanvir@subhana-sanctuary.love", "forever1912", "Tanvir");
  await seedUser(SUBHANA_UID, "subhana@subhana-sanctuary.love", "subhana1912", "Subhana");
  console.log("Seeding complete!");
}

main().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});

