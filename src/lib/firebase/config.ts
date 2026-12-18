import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDyNUtGVSlOp9VlV2-uOr7mXL6Cm4dUD7Q",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "birthday-ed004.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "birthday-ed004",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "birthday-ed004.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1059460829998",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:1059460829998:web:c5125377031c8ec52a20bf",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-Z9FQKFMB7H",
};

// Initialize Firebase once
export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth: Auth = getAuth(app);

// Connect Auth Emulator only when explicitly requested via env variable
if (typeof window !== "undefined") {
  const useEmulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true";

  if (useEmulator && !(auth as unknown as { emulatorConfig?: unknown }).emulatorConfig) {
    try {
      connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    } catch {
      // Ignore if already connected
    }
  }
}

// Initialize Cloud Firestore Database
export const db: Firestore = getFirestore(app);

// Initialize Analytics conditionally (Client-side only)
let analyticsInstance: Analytics | null = null;
export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window !== "undefined") {
    if (analyticsInstance) return analyticsInstance;
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(app);
      return analyticsInstance;
    }
  }
  return null;
}

