"use client";

import React, { useState } from "react";
import {
  Lock,
  Mail,
  Key,
  User as UserIcon,
  X,
  Sparkles,
  Check,
  AlertCircle,
  LogIn,
  UserPlus,
} from "lucide-react";
import { User } from "firebase/auth";
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from "@/lib/firebase/auth";
import { romanticAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface FirebaseAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: User) => void;
  preferredRole?: "Tanvir" | "Subhana";
}

export default function FirebaseAuthModal({
  isOpen,
  onClose,
  onSuccess,
  preferredRole = "Subhana",
}: FirebaseAuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"Tanvir" | "Subhana">(preferredRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState<string>(preferredRole);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle(role);
      if (romanticAudio) romanticAudio.playUnlockChime();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#39DDE0", "#FF65A6", "#E8C77D", "#C6A56A"],
      });
      onSuccess?.(user);
      onClose();
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Google sign-in failed";
      if (msg.includes("unauthorized-domain")) {
        setError("Domain unauthorized. Please ensure localhost is authorized in Firebase Console.");
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      let user: User;
      if (mode === "signin") {
        user = await signInWithEmail(email.trim(), password);
      } else {
        user = await signUpWithEmail(email.trim(), password, displayName.trim() || role, role);
      }

      if (romanticAudio) romanticAudio.playUnlockChime();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#39DDE0", "#FF65A6", "#E8C77D", "#C6A56A"],
      });

      onSuccess?.(user);
      onClose();
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Authentication failed";
      if (msg.includes("user-not-found") || msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        setError("Invalid email or password. Please try again.");
      } else if (msg.includes("email-already-in-use")) {
        setError("This email is already registered. Please sign in instead.");
      } else if (msg.includes("weak-password")) {
        setError("Password should be at least 6 characters.");
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Firebase Authentication"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-2xl animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#1C0E28]/95 via-[#140A1E]/95 to-[#0A0310]/98 p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden space-y-6">
        {/* Top Glow Ambient */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-36 w-72 bg-radial from-[#C6A56A]/15 to-transparent blur-2xl" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full border border-white/20 bg-black/40 text-white/70 hover:text-white transition-colors"
          title="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header Title */}
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8C77D]/40 bg-gradient-to-br from-[#2E0E25] to-[#1A0B2E] text-[#E8C77D] shadow-[0_0_20px_rgba(232,199,125,0.25)] mb-2">
            <Lock className="h-7 w-7 text-[#E8C77D]" />
          </div>
          <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#E8C77D] font-bold">
            FIREBASE SECURE CLOUD AUTH
          </span>
          <h2 className="font-cormorant text-3xl text-[#F4EDE1] font-semibold">
            {mode === "signin" ? "Sign In to Our Atelier" : "Create Secret Account"}
          </h2>
          <p className="text-xs font-serif italic text-[#D5A1A9]">
            Powered by Firebase Authentication &amp; Firestore
          </p>
        </div>

        {/* Persona Role Selection */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-sans uppercase tracking-wider text-white/50 block text-center">
            Select Your Role:
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setRole("Tanvir");
                setDisplayName("Tanvir");
              }}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                role === "Tanvir"
                  ? "border-[#39DDE0] bg-[#39DDE0]/15 text-[#39DDE0] font-bold shadow-[0_0_15px_rgba(57,221,224,0.3)]"
                  : "border-white/10 bg-white/5 text-white/60 hover:text-white"
              }`}
            >
              <span className="text-xl block mb-0.5">🤴</span>
              <span className="text-xs font-serif">Tanvir</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("Subhana");
                setDisplayName("Subhana");
              }}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                role === "Subhana"
                  ? "border-[#FF65A6] bg-[#FF65A6]/15 text-[#FF65A6] font-bold shadow-[0_0_15px_rgba(255,101,166,0.3)]"
                  : "border-white/10 bg-white/5 text-white/60 hover:text-white"
              }`}
            >
              <span className="text-xl block mb-0.5">👸</span>
              <span className="text-xs font-serif">Subhana</span>
            </button>
          </div>
        </div>

        {/* Google Sign-In Button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs sm:text-sm font-sans font-medium text-white hover:bg-white/15 active:scale-98 transition-all shadow disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="h-[1px] flex-1 bg-white/10" />
          <span className="text-[10px] uppercase font-sans text-white/40">OR EMAIL</span>
          <div className="h-[1px] flex-1 bg-white/10" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3">
          {mode === "signup" && (
            <div className="relative">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Display Name"
                className="w-full rounded-full border border-white/15 bg-black/40 px-5 py-2.5 pl-10 text-xs text-white placeholder:text-white/30 focus:border-[#39DDE0] focus:outline-none"
              />
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            </div>
          )}

          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full rounded-full border border-white/15 bg-black/40 px-5 py-2.5 pl-10 text-xs text-white placeholder:text-white/30 focus:border-[#39DDE0] focus:outline-none"
            />
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
          </div>

          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              required
              className="w-full rounded-full border border-white/15 bg-black/40 px-5 py-2.5 pl-10 text-xs text-white placeholder:text-white/30 focus:border-[#39DDE0] focus:outline-none"
            />
            <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-[11px] text-rose-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-6 py-2.5 text-xs font-serif uppercase tracking-widest text-[#F4EDE1] shadow-lg hover:border-[#E8C77D] hover:brightness-110 active:scale-98 disabled:opacity-50 transition-all cursor-pointer"
          >
            {mode === "signin" ? (
              <>
                <LogIn className="h-3.5 w-3.5" />
                <span>{isLoading ? "Signing In..." : "Sign In with Email"}</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" />
                <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center text-xs text-white/60 font-sans">
          {mode === "signin" ? (
            <span>
              Don&apos;t have an account yet?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className="text-[#39DDE0] hover:underline font-semibold"
              >
                Sign Up
              </button>
            </span>
          ) : (
            <span>
              Already registered?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                className="text-[#FF65A6] hover:underline font-semibold"
              >
                Sign In
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

