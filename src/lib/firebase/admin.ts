import { initializeApp, getApps, getApp, App, cert, applicationDefault } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

const TARGET_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "birthday-ed004";

let adminApp: App | null = null;

function initializeFirebaseAdmin(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  // Ensure Firestore emulator host is configured when running with emulators
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true" || process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    if (!process.env.FIRESTORE_EMULATOR_HOST) {
      process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
    }
  }

  // Security Check: Verify credentials strictly belong to birthday-ed004
  let credential = undefined;

  // 1. Explicit environment variable with Service Account JSON
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      if (parsed.project_id === TARGET_PROJECT_ID) {
        credential = cert(parsed);
      } else {
        console.warn(`[Firebase Admin Security Warning] Provided service account is for project '${parsed.project_id}', expected '${TARGET_PROJECT_ID}'. Refusing to load.`);
      }
    } catch (e) {
      console.error("[Firebase Admin] Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:", e);
    }
  }

  // 2. Check for birthday-ed004 specific service account file on disk (never ghost-7b055)
  if (!credential) {
    const candidatePath = path.join(process.cwd(), "service-account.json");
    if (fs.existsSync(candidatePath)) {
      try {
        const fileContent = JSON.parse(fs.readFileSync(candidatePath, "utf8"));
        if (fileContent.project_id === TARGET_PROJECT_ID) {
          credential = cert(fileContent);
        } else {
          // Explicit requirement: Never use ghost-7b055 for Firebase authorization
          // console.info is suppressed to keep logs clean
        }
      } catch {
        // Ignore file read errors
      }
    }
  }

  // 3. Fallback to Application Default Credentials or Emulator mode
  if (!credential) {
    if (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) {
      // In emulator mode, project ID is sufficient
      adminApp = initializeApp({ projectId: TARGET_PROJECT_ID });
      return adminApp;
    }
    // In production without file, attempt application default credentials
    try {
      credential = applicationDefault();
    } catch {
      // Credentials not found; app will initialize with projectId only
    }
  }

  adminApp = initializeApp({
    projectId: TARGET_PROJECT_ID,
    ...(credential ? { credential } : {}),
  });

  return adminApp;
}

export function getAdminApp(): App {
  if (!adminApp) {
    adminApp = initializeFirebaseAdmin();
  }
  return adminApp;
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminFirestore(): Firestore {
  return getFirestore(getAdminApp());
}

