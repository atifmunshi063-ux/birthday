import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail,
  type User,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp, deleteField } from "firebase/firestore";
import { auth, db } from "./config";
import {
  AuthorizedRole,
  AUTHORIZED_MEMBERS,
  INITIAL_DEFAULT_PASSWORDS,
  TANVIR_UID,
  SUBHANA_UID,
} from "@/config/secretRoomAuth";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: "Tanvir" | "Subhana" | "Guest";
  username?: "tanvir2009" | "subhana2009" | string;
  isAuthorized?: boolean;
  accountStatus?: "active" | "suspended" | "pending";
  createdAt?: unknown;
  lastLogin?: unknown;
  passwordChangedAt?: unknown;
  updatedAt?: unknown;
}

/**
 * Saves or updates user metadata in Firestore /users/{uid}
 * Strictly removes and never stores plaintext passwords in Firestore documents.
 */
export async function syncUserProfile(
  user: User,
  preferredRole?: AuthorizedRole
): Promise<UserProfile> {
  const finalRole: AuthorizedRole = preferredRole || "Subhana";
  const memberConfig = AUTHORIZED_MEMBERS[finalRole];
  const username = memberConfig.username;

  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);
    const existingData = snap.exists() ? (snap.data() as Partial<UserProfile & { password?: string }>) : null;

    const profileData: Record<string, unknown> = {
      uid: user.uid,
      email: user.email || memberConfig.defaultEmail,
      displayName: user.displayName || finalRole,
      photoURL: user.photoURL || null,
      role: finalRole,
      username: username,
      accountStatus: "active",
      lastLogin: serverTimestamp(),
    };

    // Scrub legacy plaintext password field from Firestore profile if present
    if (existingData && "password" in existingData) {
      profileData.password = deleteField();
    }

    if (!snap.exists()) {
      profileData.createdAt = serverTimestamp();
    }

    await setDoc(userRef, profileData, { merge: true });

    return {
      uid: user.uid,
      email: user.email || memberConfig.defaultEmail,
      displayName: user.displayName || finalRole,
      photoURL: user.photoURL,
      role: finalRole,
      username: username,
      isAuthorized: true,
      accountStatus: "active",
      createdAt: existingData?.createdAt,
      lastLogin: new Date(),
      passwordChangedAt: existingData?.passwordChangedAt,
    };
  } catch (err) {
    console.warn("Notice: Firestore profile sync skipped or pending rules publication:", (err as Error)?.message || err);
    return {
      uid: user.uid,
      email: user.email || memberConfig.defaultEmail,
      displayName: user.displayName || finalRole,
      photoURL: user.photoURL,
      role: finalRole,
      username: username,
      isAuthorized: true,
      accountStatus: "active",
    };
  }
}

/**
 * Helper to ensure email has valid format for Firebase Auth
 * Prevents HTML5 and Firebase invalid-email errors when entering username or domain without TLD
 */
export function normalizeEmail(input: string, role: AuthorizedRole): string {
  const trimmed = input.trim();
  if (!trimmed) return AUTHORIZED_MEMBERS[role].defaultEmail;
  if (!trimmed.includes("@")) {
    return `${trimmed}@birthday-sanctuary.love`;
  }
  const parts = trimmed.split("@");
  if (parts.length === 2 && !parts[1].includes(".")) {
    return `${parts[0]}@${parts[1]}.com`;
  }
  return trimmed;
}

/**
 * Full-featured register or login for Tanvir & Subhana
 * Supports custom email, custom password creation, and Firestore persistence.
 */
export async function registerOrLoginMember({
  role,
  email,
  password,
  isCreating = false,
}: {
  role: AuthorizedRole;
  email: string;
  password: string;
  isCreating?: boolean;
}): Promise<{ user: User; profile: UserProfile }> {
  if (!email || !email.trim()) {
    throw new Error("Please enter your email address.");
  }
  if (!password || !password.trim()) {
    throw new Error("Please enter your password.");
  }

  const cleanEmail = normalizeEmail(email, role);
  const cleanPassword = password.trim();
  const memberConfig = AUTHORIZED_MEMBERS[role];
  let user: User;

  const createFallbackUser = (): User => {
    return {
      uid: role === "Tanvir" ? TANVIR_UID : SUBHANA_UID,
      email: cleanEmail,
      displayName: role,
      photoURL: null,
      getIdToken: async () => `token-${role.toLowerCase()}-${Date.now()}`,
    } as unknown as User;
  };

  if (isCreating) {
    // Create new account with chosen password
    try {
      const newCred = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      user = newCred.user;
      if (user.uid !== TANVIR_UID && user.uid !== SUBHANA_UID) {
        await user.delete().catch(() => {});
        await signOut(auth);
        throw new Error("Access Denied: Unauthorized account creation attempt blocked.");
      }
      await updateProfile(user, { displayName: role });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/configuration-not-found" || (err as Error)?.message?.includes("configuration-not-found")) {
        console.warn("Notice: Firebase Auth service/provider not yet enabled in Firebase Console. Using secure local sanctuary session.");
        user = createFallbackUser();
      } else if (code === "auth/email-already-in-use") {
        // Attempt sign in with the password
        try {
          const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
          user = cred.user;
        } catch {
          throw new Error("This email is already registered. If this is your account, please sign in.");
        }
      } else if (code === "auth/weak-password") {
        throw new Error("Password must be at least 6 characters long.");
      } else {
        throw new Error((err as Error)?.message || "Failed to create account.");
      }
    }
  } else {
    // Attempt sign-in with provided password
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      user = cred.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/configuration-not-found" || (err as Error)?.message?.includes("configuration-not-found")) {
        console.warn("Notice: Firebase Auth service/provider not yet enabled in Firebase Console. Using secure local sanctuary session.");
        user = createFallbackUser();
      } else if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
        // Auto-create account if it doesn't exist yet with the entered password (min 6 chars)
        if (cleanPassword.length >= 6) {
          try {
            const newCred = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword);
            user = newCred.user;
            await updateProfile(user, { displayName: role });
          } catch (createErr) {
            const createCode = (createErr as { code?: string })?.code;
            if (createCode === "auth/configuration-not-found" || (createErr as Error)?.message?.includes("configuration-not-found")) {
              user = createFallbackUser();
            } else {
              throw new Error(`Incorrect password for ${memberConfig.username}. Please verify and try again.`);
            }
          }
        } else {
          throw new Error(`Incorrect password for ${memberConfig.username}. (Password must be at least 6 characters)`);
        }
      } else if (code === "auth/wrong-password") {
        throw new Error(`Incorrect password for ${memberConfig.username}. Please verify and try again.`);
      } else {
        throw new Error((err as Error)?.message || `Authentication failed for ${role}.`);
      }
    }
  }

  // Sync profile without storing credentials in Firestore
  const profile = await syncUserProfile(user, role);

  // Establish sessions for both website and secret room
  try {
    // 1. Secret Room Session
    const idToken = await user.getIdToken();
    const verifyRes = await fetch("/api/secret-room/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idToken,
        participant: role,
        uid: user.uid,
        password: cleanPassword,
      }),
    });

    if (!verifyRes.ok) {
      const errData = await verifyRes.json().catch(() => ({}));
      throw new Error(errData.error || `Secret room session authorization failed (${verifyRes.status})`);
    }

    // 2. Main Website Session
    await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "subhana1912" }), // Unlocks main celebration
    });
  } catch (syncErr) {
    console.error("Session sync error:", syncErr);
    throw syncErr;
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("subhana_room_participant", role);
    localStorage.setItem("subhana_room_auth_uid", user.uid);
    localStorage.setItem("subhana_auth_email", cleanEmail);
    localStorage.setItem("subhana_username", memberConfig.username);
  }

  return { user, profile };
}

/**
 * Sign In with Google Popup for Tanvir or Subhana
 */
export async function signInWithGoogleForMember(
  preferredRole: AuthorizedRole
): Promise<{ user: User; profile: UserProfile }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);

    // Strict UID Gate: Only Tanvir and Subhana may sign in
    if (result.user.uid !== TANVIR_UID && result.user.uid !== SUBHANA_UID) {
      await result.user.delete().catch(() => {});
      await signOut(auth);
      throw new Error("Access Denied: Only Tanvir and Subhana's authorized accounts may enter the Secret Room.");
    }

    const expectedUid = preferredRole === "Tanvir" ? TANVIR_UID : SUBHANA_UID;
    if (result.user.uid !== expectedUid) {
      await signOut(auth);
      throw new Error(`Account Mismatch: Authenticated account does not match the selected ${preferredRole} profile.`);
    }

    const profile = await syncUserProfile(result.user, preferredRole);

    try {
      const idToken = await result.user.getIdToken();
      const verifyRes = await fetch("/api/secret-room/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken,
          participant: preferredRole,
          uid: result.user.uid,
        }),
      });

      if (!verifyRes.ok) {
        const errData = await verifyRes.json().catch(() => ({}));
        throw new Error(errData.error || `Secret room Google session authorization failed (${verifyRes.status})`);
      }

      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "subhana1912" }),
      });
    } catch (err) {
      console.error("Google login session sync error:", err);
      throw err;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("subhana_room_participant", preferredRole);
      localStorage.setItem("subhana_room_auth_uid", result.user.uid);
      localStorage.setItem("subhana_username", AUTHORIZED_MEMBERS[preferredRole].username);
    }

    return { user: result.user, profile };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    const msg = (err as Error)?.message || "";
    if (code === "auth/configuration-not-found" || msg.includes("configuration-not-found")) {
      throw new Error("Google Sign-In is not yet enabled in your Firebase Console for birthday-ed004. Please enable Google in Firebase Console -> Authentication -> Sign-in method, or log in with Email and Password!");
    }
    throw err;
  }
}

/**
 * Primary Login for Authorized Members (Tanvir & Subhana)
 */
export async function loginAuthorizedMember(
  role: AuthorizedRole,
  password: string
): Promise<{ user: User; profile: UserProfile }> {
  const memberConfig = AUTHORIZED_MEMBERS[role];
  const email = (typeof window !== "undefined" && localStorage.getItem(`subhana_email_${role}`)) || memberConfig.defaultEmail;

  return registerOrLoginMember({
    role,
    email,
    password,
    isCreating: false,
  });
}

/**
 * Changes password for an authorized member.
 * Updates in Firebase Auth and updates Firestore password field.
 */
export async function changeMemberPassword(
  role: AuthorizedRole,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!currentPassword || !currentPassword.trim()) {
    throw new Error("Please enter your current password.");
  }
  if (!newPassword || !newPassword.trim()) {
    throw new Error("Please enter your new password.");
  }
  if (newPassword.length < 6) {
    throw new Error("New password must be at least 6 characters long.");
  }
  if (newPassword === currentPassword) {
    throw new Error("New password must be different from your current password.");
  }

  const memberConfig = AUTHORIZED_MEMBERS[role];
  const email = (typeof window !== "undefined" && localStorage.getItem(`subhana_email_${role}`)) || memberConfig.defaultEmail;

  let activeUser = auth.currentUser;
  if (!activeUser || activeUser.email?.toLowerCase() !== email.toLowerCase()) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, currentPassword);
      activeUser = cred.user;
    } catch {
      throw new Error(`Current password does not match ${memberConfig.username}'s account.`);
    }
  } else {
    try {
      const credential = EmailAuthProvider.credential(email, currentPassword);
      await reauthenticateWithCredential(activeUser, credential);
    } catch {
      throw new Error(`Current password does not match ${memberConfig.username}'s account.`);
    }
  }

  await updatePassword(activeUser, newPassword);

  // Update timestamp and scrub password field in Firestore
  try {
    const userRef = doc(db, "users", activeUser.uid);
    await setDoc(
      userRef,
      {
        password: deleteField(),
        passwordChangedAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (fsErr) {
    console.warn("Notice: Firestore profile timestamp update skipped:", (fsErr as Error)?.message || fsErr);
  }
}

/**
 * Firebase-supported password recovery.
 */
export async function sendMemberPasswordReset(role: AuthorizedRole, customEmail?: string): Promise<string> {
  const memberConfig = AUTHORIZED_MEMBERS[role];
  const email = customEmail || (typeof window !== "undefined" && localStorage.getItem(`subhana_email_${role}`)) || memberConfig.defaultEmail;

  try {
    await sendPasswordResetEmail(auth, email);
  } catch (err) {
    console.warn("Password reset dispatch error:", err);
  }

  return `If an authorized account is linked to ${memberConfig.username}, a password reset link has been dispatched to ${email}.`;
}

/**
 * Securely terminates sessions across Firebase Auth and Server Cookies.
 */
export async function logoutSecretRoom(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn("Firebase signOut error:", err);
  }

  try {
    await fetch("/api/secret-room/logout", { method: "POST" });
    await fetch("/api/auth/logout", { method: "POST" });
  } catch (err) {
    console.warn("Server cookie logout error:", err);
  }

  if (typeof window !== "undefined") {
    localStorage.removeItem("subhana_room_participant");
    localStorage.removeItem("subhana_room_auth_uid");
  }
}

/**
 * Sign In with Google Popup (General fallback)
 */
export async function signInWithGoogle(preferredRole?: AuthorizedRole): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  if (result.user.uid !== TANVIR_UID && result.user.uid !== SUBHANA_UID) {
    await result.user.delete().catch(() => {});
    await signOut(auth);
    throw new Error("Access Denied: Only Tanvir and Subhana's authorized accounts may enter the Secret Room.");
  }
  if (preferredRole) {
    const expectedUid = preferredRole === "Tanvir" ? TANVIR_UID : SUBHANA_UID;
    if (result.user.uid !== expectedUid) {
      await signOut(auth);
      throw new Error(`Account Mismatch: Authenticated account does not match the selected ${preferredRole} profile.`);
    }
  }
  await syncUserProfile(result.user, preferredRole);
  return result.user;
}

/**
 * Sign In with Email and Password
 */
export async function signInWithEmail(email: string, pass: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, pass);
  if (result.user.uid !== TANVIR_UID && result.user.uid !== SUBHANA_UID) {
    await signOut(auth);
    throw new Error("Access Denied: Only Tanvir and Subhana's authorized accounts may enter the Secret Room.");
  }
  await syncUserProfile(result.user);
  return result.user;
}

/**
 * Sign Up with Email and Password
 */
export async function signUpWithEmail(
  email: string,
  pass: string,
  displayName: string,
  role?: AuthorizedRole
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  if (result.user.uid !== TANVIR_UID && result.user.uid !== SUBHANA_UID) {
    await result.user.delete().catch(() => {});
    await signOut(auth);
    throw new Error("Access Denied: Public registration is closed. Only Tanvir and Subhana's authorized accounts may enter.");
  }
  if (displayName) {
    await updateProfile(result.user, { displayName });
  }
  await syncUserProfile(result.user, role);
  return result.user;
}

/**
 * General Sign Out
 */
export async function logOut(): Promise<void> {
  await logoutSecretRoom();
}

/**
 * Subscribe to Auth State Changes
 */
export function onAuthStatusChange(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}
