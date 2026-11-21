"use client";

import React, { useState } from "react";
import { Lock, Unlock, Sparkles, Heart, AlertCircle, HelpCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

interface PasswordScreenProps {
  onUnlockSuccess: () => void;
}

export default function PasswordScreen({ onUnlockSuccess }: PasswordScreenProps) {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || isLoading || isUnlocked) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsUnlocked(true);

        // Sound chime
        if (romanticAudio) {
          romanticAudio.playUnlockChime();
        }

        // Celebration explosion
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ["#f43f5e", "#fb7185", "#d4af37", "#fef08a", "#ffe4e6"],
        });

        // Trigger transition to next screen after lock animation
        setTimeout(() => {
          onUnlockSuccess();
        }, 1600);
      } else {
        setError(data.error || "That secret key didn't work, my love. Please try again.");
      }
    } catch {
      setError("Network or server connection issue. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-gradient-to-b from-[#18030b] via-[#240613] to-[#120208] px-4 py-8 text-white">
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-rose-900/25 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-[450px] w-[600px] -translate-x-1/2 rounded-full bg-amber-600/15 blur-[140px]"
        aria-hidden="true"
      />

      {/* Decorative floral and romantic top badge */}
      <div className="mb-6 flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/40 px-4 py-1.5 backdrop-blur-md shadow-lg animate-fade-in">
        <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
        <span className="text-[11px] sm:text-xs tracking-widest uppercase font-serif text-rose-200">
          A Private Gift for Subhana
        </span>
        <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
      </div>

      {/* Card container */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-rose-900/50 bg-[#280716]/85 p-6 sm:p-10 text-center shadow-[0_20px_60px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-all duration-500">
        {/* Animated Golden Lock */}
        <div className="relative mx-auto mb-6 sm:mb-8 flex h-24 w-24 items-center justify-center">
          {/* Glowing Aura Ring */}
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/30 to-rose-500/30 blur-xl transition-all duration-700 ${
              isUnlocked ? "scale-150 opacity-100 bg-amber-400/50" : "animate-pulse opacity-70"
            }`}
          />

          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-2xl border border-amber-400/50 bg-gradient-to-b from-[#3d0b23] to-[#1f0511] shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all duration-700 ${
              isUnlocked ? "rotate-6 scale-110 border-amber-300 shadow-[0_0_50px_rgba(212,175,55,0.8)]" : ""
            }`}
          >
            {isUnlocked ? (
              <Unlock className="h-10 w-10 text-amber-300 animate-bounce" />
            ) : (
              <Lock className="h-10 w-10 text-amber-300 drop-shadow-[0_2px_10px_rgba(212,175,55,0.6)]" />
            )}
          </div>
        </div>

        {/* Headings */}
        <h1 className="mb-3 font-serif text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-rose-200 to-amber-200">
          {SITE_CONFIG.passwordProtection.welcomeMessage}
        </h1>

        <p className="mb-6 sm:mb-8 text-xs sm:text-sm leading-relaxed text-rose-200/80 font-sans">
          {SITE_CONFIG.passwordProtection.welcomeSubtitle}
        </p>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder={SITE_CONFIG.passwordProtection.inputPlaceholder}
              disabled={isLoading || isUnlocked}
              className="w-full min-h-[48px] rounded-2xl border border-rose-500/40 bg-black/40 px-4 py-3 sm:py-3.5 text-center text-sm font-medium text-rose-100 placeholder-rose-300/40 shadow-inner backdrop-blur-sm transition-all focus:border-amber-400 focus:bg-black/60 focus:outline-none focus:ring-2 focus:ring-amber-400/40 disabled:opacity-50"
              autoFocus
              aria-label="Secret password"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="flex items-center justify-center gap-2 rounded-xl bg-rose-950/70 p-3 text-xs text-rose-300 border border-rose-800/60 animate-shake"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Unlock Button */}
          <button
            type="submit"
            disabled={isLoading || isUnlocked || !password.trim()}
            className="group relative flex w-full min-h-[48px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 px-6 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_10px_25px_rgba(244,63,94,0.4)] transition-all duration-300 hover:shadow-[0_12px_30px_rgba(244,63,94,0.6)] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="relative z-10 flex items-center gap-2 font-serif">
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Unlocking Magic...</span>
                </>
              ) : isUnlocked ? (
                <>
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  <span>Door Opened ❤️</span>
                </>
              ) : (
                <>
                  <span>{SITE_CONFIG.passwordProtection.unlockButtonText}</span>
                  <Heart className="h-4 w-4 transition-transform group-hover:scale-125 fill-white text-white" />
                </>
              )}
            </span>
          </button>
        </form>

        {/* Password Hint toggle */}
        <div className="mt-6 border-t border-rose-950/80 pt-4">
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-rose-300/60 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 rounded-lg px-2"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHint ? "Hide Hint" : "Need a little hint?"}</span>
          </button>

          {showHint && (
            <p className="mt-2 text-xs italic text-amber-300/90 bg-rose-950/40 p-2.5 rounded-xl border border-amber-500/20 animate-fade-in">
              {SITE_CONFIG.passwordProtection.hint}
            </p>
          )}
        </div>
      </div>

      {/* Subtle bottom note */}
      <p className="mt-8 text-xs font-serif tracking-wider text-rose-300/50">
        Crafted with love by Tanvir for Subhana
      </p>
    </div>
  );
}
