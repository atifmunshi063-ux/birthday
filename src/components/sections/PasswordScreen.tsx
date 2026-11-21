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
  const [isInputFocused, setIsInputFocused] = useState(false);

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

        // Play romantic unlock chime
        if (romanticAudio) {
          romanticAudio.playUnlockChime();
        }

        // Multi-stage celebratory confetti explosion
        const count = 180;
        const defaults = {
          origin: { y: 0.6 },
          colors: ["#f43f5e", "#fb7185", "#d4af37", "#fef08a", "#ffffff"],
        };

        function fire(particleRatio: number, opts: confetti.Options) {
          confetti({
            ...defaults,
            ...opts,
            particleCount: Math.floor(count * particleRatio),
          });
        }

        fire(0.3, { spread: 60, startVelocity: 45 });
        fire(0.2, { spread: 100 });
        fire(0.35, { spread: 120, decay: 0.91, scalar: 0.8 });
        fire(0.15, { spread: 140, startVelocity: 35 });

        // Trigger transition to next screen after lock animation
        setTimeout(() => {
          onUnlockSuccess();
        }, 1800);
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
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#18030b] via-[#240613] to-[#120208] px-4 py-8 text-white">
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-rose-900/25 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-[450px] w-[600px] -translate-x-1/2 rounded-full bg-amber-600/15 blur-[140px]"
        aria-hidden="true"
      />

      {/* Golden Expanding Shockwave upon Unlock */}
      {isUnlocked && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <div className="h-40 w-40 rounded-full bg-gradient-to-tr from-amber-400 via-yellow-200 to-rose-400 opacity-80 blur-xl animate-[ping_1.8s_ease-out_forwards]" />
        </div>
      )}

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
        {/* 3D Realistic Golden Lock */}
        <div className="relative mx-auto mb-6 sm:mb-8 flex h-28 w-28 items-center justify-center perspective-1000">
          {/* Glowing Aura Ring */}
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/30 to-rose-500/30 blur-xl transition-all duration-700 ${
              isUnlocked ? "scale-150 opacity-100 bg-amber-400/60" : "animate-pulse opacity-70"
            }`}
          />

          {/* 3D Golden Padlock SVG Container */}
          <div
            className={`relative flex flex-col items-center justify-center transition-all duration-700 ${
              isUnlocked ? "rotate-12 scale-110 drop-shadow-[0_0_35px_rgba(251,191,36,0.9)]" : ""
            }`}
          >
            {/* Shackle */}
            <div
              className={`h-12 w-14 rounded-t-full border-4 border-amber-300 transition-all duration-500 ${
                isUnlocked
                  ? "-translate-y-3.5 rotate-[-35deg] origin-top-left border-yellow-200"
                  : "border-amber-400 shadow-sm"
              }`}
            />

            {/* Lock Body */}
            <div className="relative -mt-2 flex h-16 w-20 items-center justify-center rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-[#e2c974] via-[#c59b27] to-[#8d6910] shadow-[0_8px_25px_rgba(0,0,0,0.6)]">
              {/* Inner bevel */}
              <div className="flex h-12 w-16 items-center justify-center rounded-xl bg-gradient-to-b from-[#8f6e16] to-[#594206] shadow-inner">
                {isUnlocked ? (
                  <Sparkles className="h-6 w-6 text-amber-200 animate-spin" />
                ) : (
                  /* Glowing Keyhole */
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-black shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                    <div className="h-3 w-1.5 -mt-0.5 bg-black" />
                  </div>
                )}
              </div>
            </div>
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
          <div
            className={`relative rounded-2xl p-[1px] transition-all duration-300 ${
              isInputFocused
                ? "bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                : "bg-rose-500/30"
            }`}
          >
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
              placeholder={SITE_CONFIG.passwordProtection.inputPlaceholder}
              disabled={isLoading || isUnlocked}
              className="w-full min-h-[48px] rounded-2xl bg-black/60 px-4 py-3 sm:py-3.5 text-center text-sm font-medium text-rose-100 placeholder-rose-300/40 shadow-inner backdrop-blur-sm transition-all focus:bg-black/80 focus:outline-none disabled:opacity-50"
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
