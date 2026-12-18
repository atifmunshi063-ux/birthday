"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Lock,
  Key,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  X,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { User } from "firebase/auth";
import confetti from "canvas-confetti";
import {
  AuthorizedRole,
  AUTHORIZED_MEMBERS,
} from "@/config/secretRoomAuth";
import {
  registerOrLoginMember,
  signInWithGoogleForMember,
  changeMemberPassword,
  sendMemberPasswordReset,
  normalizeEmail,
  UserProfile,
} from "@/lib/firebase/auth";
import { romanticAudio } from "@/lib/audio";

interface SecretRoomLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User, role: AuthorizedRole, profile: UserProfile) => void;
  initialRole?: AuthorizedRole | null;
}

type ModalView = "select_account" | "enter_password" | "change_password" | "forgot_password";

export default function SecretRoomLoginModal({
  isOpen,
  onClose,
  onSuccess,
  initialRole = null,
}: SecretRoomLoginModalProps) {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<ModalView>(initialRole ? "enter_password" : "select_account");
  const [selectedRole, setSelectedRole] = useState<AuthorizedRole | null>(initialRole);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Form Mode: Default to Create Password
  const [authMode, setAuthMode] = useState<"login" | "create">("create");

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changeConfirmPassword, setChangeConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [changePassSuccess, setChangePassSuccess] = useState<string | null>(null);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Recovery form state
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);

  if (!isOpen || !mounted) return null;

  // Handle Account Selection
  const handleSelectAccount = (role: AuthorizedRole) => {
    setSelectedRole(role);
    setView("enter_password");
    setAuthMode("create");
    const savedEmail = (typeof window !== "undefined" && localStorage.getItem(`subhana_email_${role}`)) || "";
    setEmail(savedEmail || "");
    setPassword("");
    setConfirmPass("");
    setLoginError(null);
    setChangePassError(null);
    setChangePassSuccess(null);
    setRecoveryMessage(null);
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  // Back to Account Selection
  const handleBackToSelect = () => {
    setView("select_account");
    setPassword("");
    setConfirmPass("");
    setLoginError(null);
    setChangePassError(null);
    setChangePassSuccess(null);
    setRecoveryMessage(null);
  };

  // Handle Login / Account Creation Submission
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || isLoggingIn) return;

    if (!email.trim()) {
      setLoginError("Please enter your email address.");
      return;
    }
    if (!password.trim()) {
      setLoginError("Please enter your password.");
      return;
    }

    if (authMode === "create") {
      if (password.length < 6) {
        setLoginError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPass) {
        setLoginError("Passwords do not match.");
        return;
      }
    }

    setIsLoggingIn(true);
    setLoginError(null);

    try {
      const formattedEmail = normalizeEmail(email.trim(), selectedRole);
      if (typeof window !== "undefined") {
        localStorage.setItem(`subhana_email_${selectedRole}`, formattedEmail);
      }

      const { user, profile } = await registerOrLoginMember({
        role: selectedRole,
        email: formattedEmail,
        password: password.trim(),
        isCreating: authMode === "create",
      });

      // Celebration Feedback
      if (romanticAudio) romanticAudio.playUnlockChime();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#39DDE0", "#FF65A6", "#875BFF", "#E8C77D"],
      });

      onSuccess(user, selectedRole, profile);
    } catch (err: unknown) {
      const message = (err as Error)?.message || "Failed to authenticate. Please check your credentials.";
      setLoginError(message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Google Sign In
  const handleGoogleSignInWithRole = async (roleToUse: AuthorizedRole) => {
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      const { user, profile } = await signInWithGoogleForMember(roleToUse);

      if (romanticAudio) romanticAudio.playUnlockChime();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#39DDE0", "#FF65A6", "#875BFF", "#E8C77D"],
      });

      onSuccess(user, roleToUse, profile);
    } catch (err: unknown) {
      setLoginError((err as Error)?.message || "Google sign-in was cancelled or failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!selectedRole || isLoggingIn) return;
    await handleGoogleSignInWithRole(selectedRole);
  };

  // Handle Password Change Submission
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || isChangingPass) return;

    setChangePassError(null);
    setChangePassSuccess(null);

    if (!currentPassword.trim()) {
      setChangePassError("Current password is required.");
      return;
    }
    if (!newPassword.trim()) {
      setChangePassError("New password cannot be empty.");
      return;
    }
    if (newPassword.length < 6) {
      setChangePassError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== changeConfirmPassword) {
      setChangePassError("New password and confirm password do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setChangePassError("New password must be different from current password.");
      return;
    }

    setIsChangingPass(true);

    try {
      await changeMemberPassword(selectedRole, currentPassword.trim(), newPassword.trim());

      setChangePassSuccess("Password updated and saved successfully in Firestore! 💜");
      setCurrentPassword("");
      setNewPassword("");
      setChangeConfirmPassword("");

      if (romanticAudio) romanticAudio.playWhisperChime();

      setTimeout(() => {
        setView("enter_password");
        setChangePassSuccess(null);
      }, 2500);
    } catch (err: unknown) {
      const message = (err as Error)?.message || "Failed to update password. Please check your current password.";
      setChangePassError(message);
    } finally {
      setIsChangingPass(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async () => {
    if (!selectedRole || isRecovering) return;

    setIsRecovering(true);
    setRecoveryMessage(null);

    try {
      const feedback = await sendMemberPasswordReset(selectedRole, email);
      setRecoveryMessage(feedback);
    } catch {
      setRecoveryMessage(
        `If an authorized account is linked to ${selectedRole}, a password reset link has been dispatched.`
      );
    } finally {
      setIsRecovering(false);
    }
  };

  const activeConfig = selectedRole ? AUTHORIZED_MEMBERS[selectedRole] : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secret Room Authentication"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/92 p-3 sm:p-4 backdrop-blur-2xl animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#1C0E28] via-[#140A1E] to-[#0A0310] p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.98),0_0_40px_rgba(135,91,255,0.18)] overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-44 w-80 bg-radial from-[#875BFF]/25 via-[#FF65A6]/15 to-transparent blur-3xl" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close modal"
          title="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* =========================================================================
            VIEW 1: BALANCED ACCOUNT SELECTION (TANVIR OR SUBHANA)
            ========================================================================= */}
        {view === "select_account" && (
          <div className="space-y-6 text-center animate-fade-in">
            {/* Lock / Sanctuary Icon Badge */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8C77D]/50 bg-gradient-to-br from-[#875BFF] via-[#FF65A6] to-[#35132D] text-[#E8C77D] shadow-[0_0_20px_rgba(232,199,125,0.3)]">
              <Lock className="h-7 w-7 text-[#E8C77D]" />
            </div>

            {/* Header Titles */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#39DDE0] font-bold">
                SECRET COUPLE SANCTUARY
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#F4EDE1]">
                Welcome Home 💜
              </h2>
              <p className="font-sans text-xs text-[#D5A1A9]">
                Choose your private identity to enter tonight&apos;s sanctuary
              </p>
            </div>

            {/* Balanced Two Account Cards: Tanvir & Subhana */}
            <div className="grid grid-cols-2 gap-3.5 pt-2">
              {/* Tanvir Card */}
              <button
                type="button"
                onClick={() => handleSelectAccount("Tanvir")}
                className="group relative rounded-2xl border border-[#39DDE0]/30 bg-gradient-to-b from-[#112A32] via-[#0E1D24] to-[#0A0310] p-4 sm:p-5 text-center transition-all duration-300 hover:scale-[1.02] hover:border-[#39DDE0] hover:shadow-[0_10px_25px_rgba(57,221,224,0.25)] active:scale-95 cursor-pointer"
              >
                <div className="text-4xl sm:text-5xl mb-2 transition-transform group-hover:scale-110 drop-shadow">
                  🤴
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F4EDE1]">Tanvir</h3>
                <span className="text-[10px] font-mono text-[#39DDE0] bg-[#39DDE0]/10 px-2 py-0.5 rounded-full border border-[#39DDE0]/30 inline-block mt-1 font-semibold">
                  tanvir2009
                </span>
                <span className="text-[10px] font-sans uppercase tracking-wider text-[#39DDE0]/80 block mt-2 font-medium">
                  Enter as Tanvir
                </span>
              </button>

              {/* Subhana Card */}
              <button
                type="button"
                onClick={() => handleSelectAccount("Subhana")}
                className="group relative rounded-2xl border border-[#FF65A6]/30 bg-gradient-to-b from-[#331326] via-[#210C19] to-[#0A0310] p-4 sm:p-5 text-center transition-all duration-300 hover:scale-[1.02] hover:border-[#FF65A6] hover:shadow-[0_10px_25px_rgba(255,101,166,0.25)] active:scale-95 cursor-pointer"
              >
                <div className="text-4xl sm:text-5xl mb-2 transition-transform group-hover:scale-110 drop-shadow">
                  👸
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F4EDE1]">Subhana</h3>
                <span className="text-[10px] font-mono text-[#FF65A6] bg-[#FF65A6]/10 px-2 py-0.5 rounded-full border border-[#FF65A6]/30 inline-block mt-1 font-semibold">
                  subhana2009
                </span>
                <span className="text-[10px] font-sans uppercase tracking-wider text-[#FF65A6]/80 block mt-2 font-medium">
                  Enter as Subhana
                </span>
              </button>
            </div>

            {/* Direct Google Sign In Options */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-3 py-1">
                <div className="h-[1px] flex-1 bg-white/10" />
                <span className="text-[10px] uppercase font-sans text-white/40 tracking-wider">
                  OR GOOGLE SIGN IN
                </span>
                <div className="h-[1px] flex-1 bg-white/10" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole("Tanvir");
                    handleGoogleSignInWithRole("Tanvir");
                  }}
                  disabled={isLoggingIn}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#39DDE0]/30 bg-[#39DDE0]/10 px-3 py-2.5 text-xs font-sans text-white hover:bg-[#39DDE0]/20 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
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
                  <span className="truncate">Google (Tanvir)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole("Subhana");
                    handleGoogleSignInWithRole("Subhana");
                  }}
                  disabled={isLoggingIn}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#FF65A6]/30 bg-[#FF65A6]/10 px-3 py-2.5 text-xs font-sans text-white hover:bg-[#FF65A6]/20 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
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
                  <span className="truncate">Google (Subhana)</span>
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="pt-2 flex items-center justify-center gap-1.5 text-[10px] text-[#E8C77D]/70 font-sans tracking-wide">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E8C77D]" />
              <span>tanvir2009 &amp; subhana2009 • Private Cloud Sanctuary</span>
            </div>
          </div>
        )}

        {/* =========================================================================
            VIEW 2: ENTER OR CREATE PASSWORD
            ========================================================================= */}
        {view === "enter_password" && activeConfig && (
          <div className="space-y-4 animate-fade-in">
            {/* Header: Switch Account */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 pr-10">
              <button
                type="button"
                onClick={handleBackToSelect}
                className="inline-flex items-center gap-1.5 text-xs font-sans text-[#D5A1A9] hover:text-[#39DDE0] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Switch Account</span>
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-sm">{activeConfig.avatarEmoji}</span>
                <span
                  className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border font-semibold"
                  style={{
                    color: activeConfig.themeColor,
                    borderColor: `${activeConfig.themeColor}50`,
                    backgroundColor: `${activeConfig.themeColor}15`,
                  }}
                >
                  {activeConfig.username}
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="text-center space-y-1.5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                Login as {activeConfig.displayName} 💜
              </h2>
              <p className="font-sans text-xs text-[#D5A1A9]">
                {authMode === "create"
                  ? `Enter your email and create your password for ${activeConfig.username}.`
                  : `Enter your email and password for ${activeConfig.username}.`}
              </p>
            </div>

            {/* Auth Mode Switch */}
            <div className="grid grid-cols-2 p-1 bg-black/50 rounded-2xl border border-white/10 text-xs font-sans">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setLoginError(null);
                }}
                className={`py-2 rounded-xl transition-all cursor-pointer font-medium ${
                  authMode === "login"
                    ? "bg-[#875BFF]/30 text-white font-bold border border-[#875BFF]/50 shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("create");
                  setLoginError(null);
                }}
                className={`py-2 rounded-xl transition-all cursor-pointer font-medium ${
                  authMode === "create"
                    ? "bg-[#FF65A6]/30 text-white font-bold border border-[#FF65A6]/50 shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Create Password
              </button>
            </div>

            {/* Password Form */}
            <form onSubmit={handleAuthSubmit} noValidate className="space-y-3">
              {/* Email Field */}
              <div className="space-y-1">
                <label className="text-[10px] font-sans tracking-wider uppercase text-white/70 block">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`e.g. ${activeConfig.username}@gmail.com or your email`}
                    required
                    disabled={isLoggingIn}
                    className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pl-10 text-xs font-sans text-[#F4EDE1] placeholder:text-white/25 focus:border-[#39DDE0]/60 focus:outline-none focus:ring-1 focus:ring-[#39DDE0]/40 transition-all"
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E8C77D]" />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="text-[10px] font-sans tracking-wider uppercase text-white/70 block">
                  {authMode === "create" ? "Create Password (min 6 chars)" : "Password"}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      authMode === "create"
                        ? "Enter your new custom password..."
                        : `Enter password for ${activeConfig.username}...`
                    }
                    autoFocus
                    required
                    disabled={isLoggingIn}
                    className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pl-10 pr-10 text-xs font-sans text-[#F4EDE1] placeholder:text-white/25 focus:border-[#39DDE0]/60 focus:outline-none focus:ring-1 focus:ring-[#39DDE0]/40 transition-all"
                  />
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E8C77D]" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-0.5 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Field */}
              {authMode === "create" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-sans tracking-wider uppercase text-white/70 block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Repeat your custom password..."
                      required
                      disabled={isLoggingIn}
                      className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pl-10 pr-10 text-xs font-sans text-[#F4EDE1] placeholder:text-white/25 focus:border-[#39DDE0]/60 focus:outline-none focus:ring-1 focus:ring-[#39DDE0]/40 transition-all"
                    />
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E8C77D]" />
                  </div>
                </div>
              )}

              {/* Error Feedback */}
              {loginError && (
                <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-950/70 border border-rose-500/50 text-xs text-rose-200 animate-shake">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#35132D] px-6 py-2.5 text-xs font-sans uppercase tracking-[0.2em] text-[#F4EDE1] shadow-lg transition-transform hover:scale-[1.02] active:scale-98 disabled:opacity-50 font-bold cursor-pointer"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#E8C77D]" />
                    <span>Processing {activeConfig.username}...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#E8C77D]" />
                    <span>
                      {authMode === "create" ? `Create Password & Enter` : `Enter Secret Room`}
                    </span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 py-1">
                <div className="h-[1px] flex-1 bg-white/10" />
                <span className="text-[10px] uppercase font-sans text-white/40">OR GOOGLE</span>
                <div className="h-[1px] flex-1 bg-white/10" />
              </div>

              {/* Google Sign In Option */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoggingIn}
                className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-sans text-white hover:bg-white/10 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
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
                <span>Continue with Google as {activeConfig.displayName}</span>
              </button>

              {/* Sub-actions */}
              <div className="flex items-center justify-between pt-1 text-xs font-sans text-[#D5A1A9]">
                <button
                  type="button"
                  onClick={() => {
                    setView("change_password");
                    setChangePassError(null);
                    setChangePassSuccess(null);
                  }}
                  className="hover:text-[#39DDE0] underline decoration-[#39DDE0]/40 transition-colors cursor-pointer"
                >
                  Change Password
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setView("forgot_password");
                    setRecoveryMessage(null);
                  }}
                  className="hover:text-[#FF65A6] underline decoration-[#FF65A6]/40 transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            </form>
          </div>
        )}

        {/* =========================================================================
            VIEW 3: CHANGE PASSWORD
            ========================================================================= */}
        {view === "change_password" && activeConfig && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <button
                type="button"
                onClick={() => setView("enter_password")}
                className="inline-flex items-center gap-1.5 text-xs font-sans text-[#D5A1A9] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>

              <span className="text-[10px] font-sans uppercase tracking-widest text-[#E8C77D] font-bold">
                SECURITY SETTINGS
              </span>
            </div>

            <div className="text-center space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                Change Password
              </h2>
              <p className="font-sans text-xs text-[#D5A1A9]">
                Updating credentials for {activeConfig.displayName} ({activeConfig.username}).
              </p>
            </div>

            {changePassSuccess && (
              <div className="flex items-start gap-2 p-3 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{changePassSuccess}</span>
              </div>
            )}

            {changePassError && (
              <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-950/70 border border-rose-500/50 text-xs text-rose-200 animate-shake">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{changePassError}</span>
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-3 pt-1">
              <div className="space-y-1">
                <label className="text-[11px] font-sans tracking-wider uppercase text-white/70 block">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password..."
                    disabled={isChangingPass}
                    required
                    className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pr-10 text-xs font-sans text-white placeholder:text-white/25 focus:border-[#39DDE0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    {showCurrentPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans tracking-wider uppercase text-white/70 block">
                  New Password (min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password..."
                    disabled={isChangingPass}
                    required
                    minLength={6}
                    className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pr-10 text-xs font-sans text-white placeholder:text-white/25 focus:border-[#39DDE0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    {showNewPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans tracking-wider uppercase text-white/70 block">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    value={changeConfirmPassword}
                    onChange={(e) => setChangeConfirmPassword(e.target.value)}
                    placeholder="Repeat new password..."
                    disabled={isChangingPass}
                    required
                    minLength={6}
                    className="w-full rounded-2xl border border-white/10 bg-[#0B0410]/80 px-3.5 py-2.5 pr-10 text-xs font-sans text-white placeholder:text-white/25 focus:border-[#39DDE0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    {showConfirmPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setView("enter_password")}
                  disabled={isChangingPass}
                  className="rounded-2xl border border-white/15 bg-white/5 py-2.5 text-xs font-sans uppercase tracking-wider text-white/70 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50 cursor-pointer font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isChangingPass}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] to-[#FF65A6] py-2.5 text-xs font-sans uppercase tracking-wider text-[#F4EDE1] shadow-md hover:scale-[1.02] active:scale-98 transition-all disabled:opacity-50 font-bold cursor-pointer"
                >
                  {isChangingPass ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E8C77D]" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* =========================================================================
            VIEW 4: PASSWORD RECOVERY (FORGOT PASSWORD)
            ========================================================================= */}
        {view === "forgot_password" && activeConfig && (
          <div className="space-y-5 animate-fade-in text-center">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <button
                type="button"
                onClick={() => setView("enter_password")}
                className="inline-flex items-center gap-1.5 text-xs font-sans text-[#D5A1A9] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Login</span>
              </button>

              <span className="text-[10px] font-sans uppercase tracking-widest text-[#39DDE0] font-bold">
                RECOVERY
              </span>
            </div>

            <div className="space-y-1">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#39DDE0]/50 bg-[#39DDE0]/10 text-[#39DDE0] mb-2 shadow-[0_0_20px_rgba(57,221,224,0.25)]">
                <Mail className="h-7 w-7" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                Password Recovery
              </h2>
              <p className="font-sans text-xs text-[#D5A1A9]">
                Send a secure password reset link for {activeConfig.displayName} ({activeConfig.username}).
              </p>
            </div>

            {recoveryMessage ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#0B0410] border border-[#39DDE0]/40 text-xs text-[#F4EDE1]/90 font-sans leading-relaxed">
                  <CheckCircle2 className="h-5 w-5 text-[#39DDE0] mx-auto mb-2" />
                  <p>{recoveryMessage}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setView("enter_password")}
                  className="w-full rounded-2xl border border-white/15 bg-white/5 py-2.5 text-xs font-sans uppercase tracking-wider text-white hover:bg-white/10 transition-all cursor-pointer font-medium"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <p className="text-xs font-sans text-white/60 leading-relaxed px-2">
                  Click below to send a Firebase password reset email to:
                  <br />
                  <strong className="text-white font-mono mt-1 inline-block">{email || `${activeConfig.username}@gmail.com`}</strong>
                </p>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={isRecovering}
                  className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#39DDE0]/60 bg-gradient-to-r from-[#112A32] via-[#875BFF] to-[#35132D] px-6 py-2.5 text-xs font-sans uppercase tracking-widest text-[#F4EDE1] shadow-lg hover:scale-[1.02] active:scale-98 transition-all disabled:opacity-50 font-bold cursor-pointer"
                >
                  {isRecovering ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#39DDE0]" />
                      <span>Sending Reset Link...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 text-[#39DDE0]" />
                      <span>Send Password Reset Email</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
