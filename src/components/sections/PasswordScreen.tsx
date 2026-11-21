"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AlertCircle, HelpCircle, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";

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
          colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426", "#ffffff"],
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
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#10090C] text-[#F4EDE1] px-6 py-12 lg:py-0">
      {/* Background Film Grain */}
      <div className="pointer-events-none absolute inset-0 bg-film-grain opacity-40 z-0" />

      {/* Ambient Rose Petals Background Video (02-rose-petals-background.mp4) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-35">
        <CinematicVideo
          src="/videos/02-rose-petals-background.mp4"
          poster="/videos/02-rose-petals-background.jpg"
          aspectRatio="auto"
          className="h-full w-full object-cover"
          videoClassName="h-full w-full object-cover scale-105"
          loop={true}
          autoPlay={true}
          muted={true}
          borderTreatment="none"
          rounded="none"
          vignette={true}
          overlayGradient={true}
        />
      </div>

      {/* Dramatic Atmosphere Vignette */}
      <div
        className="pointer-events-none absolute -top-40 left-1/3 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-br from-[#461426]/30 via-[#210912]/20 to-transparent blur-[160px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 h-[600px] w-[600px] rounded-full bg-[#C6A56A]/10 blur-[180px]"
        aria-hidden="true"
      />

      {/* Golden Expanding Shockwave upon Unlock */}
      {isUnlocked && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <div className="h-44 w-44 rounded-full bg-gradient-to-tr from-[#C6A56A] via-[#F4EDE1] to-[#D5A1A9] opacity-80 blur-2xl animate-[ping_1.8s_ease-out_forwards]" />
        </div>
      )}

      {/* Main Asymmetrical Editorial Container */}
      <div className="relative z-10 mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        
        {/* Left Editorial Art Column (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-8 text-left">
          
          {/* Chapter Metadata */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.3em] text-[#C6A56A]">
              CHAPTER I · THE THRESHOLD
            </span>
            <span className="h-[1px] w-12 bg-[#C6A56A]/30" />
            <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#D5A1A9]/70">
              SUBHANA&apos;S PRIVATE WORLD
            </span>
          </div>

          {/* Grand Headline */}
          <div className="space-y-4">
            <h1 className="font-cormorant text-4xl sm:text-6xl lg:text-7xl font-normal tracking-[0.04em] leading-[1.08] text-[#F4EDE1]">
              A Little Surprise Awaits You,{" "}
              <span className="italic font-light text-transparent bg-clip-text bg-gradient-to-r from-[#F4EDE1] via-[#E5C78A] to-[#D5A1A9]">
                Subhana.
              </span>
            </h1>
            
            <p className="max-w-xl text-sm sm:text-base font-sans font-light leading-relaxed text-[#F4EDE1]/75">
              Someone special who holds you closer than the stars has prepared a little world just for you.
              Enter the secret password whispered to your heart to open the door.
            </p>
          </div>

          {/* Framed Botanical Fine Art Vignette */}
          <div className="relative h-48 sm:h-64 w-full sm:w-[480px] overflow-hidden rounded-sm border border-[#C6A56A]/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            <Image
              src="/editorial/cinematic-rose.svg"
              alt="Atelier Floral Still Life"
              fill
              className="object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10090C] via-transparent to-transparent opacity-75" />
            
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]/90">
              <span>PLATE 01 · DEVOTION</span>
              <span>19 · 12 · 2026</span>
            </div>
          </div>
        </div>

        {/* Right Haute Couture Unlock Column (5 cols on desktop) */}
        <div className="lg:col-span-5 bg-[#17060e]/80 border border-[#C6A56A]/25 p-8 sm:p-10 rounded-sm shadow-[0_25px_60px_rgba(0,0,0,0.85)] backdrop-blur-md space-y-8">
          
          {/* Minimalist Emblem Header */}
          <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-5">
            <div>
              <p className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                PRIVATE ACCESS
              </p>
              <h2 className="font-cormorant text-xl font-bold tracking-wider text-[#F4EDE1] mt-0.5">
                The Secret Key
              </h2>
            </div>
            
            {/* Antique Keyhole Seal */}
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A56A]/40 bg-[#210912] shadow-inner">
              <span className="text-sm font-serif text-[#C6A56A]">✦</span>
            </div>
          </div>

          {/* Password Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-serif uppercase tracking-[0.2em] text-[#D5A1A9]/80">
                Secret Phrase
              </label>
              
              <div
                className={`relative border-b transition-colors duration-300 pb-2 ${
                  isInputFocused ? "border-[#C6A56A]" : "border-[#C6A56A]/30"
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
                  placeholder="Enter your secret password"
                  disabled={isLoading || isUnlocked}
                  className="w-full bg-transparent px-0 text-base font-serif tracking-widest text-[#F4EDE1] placeholder-[#D5A1A9]/40 focus:outline-none"
                  autoFocus
                  aria-label="Secret password"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-sm bg-[#461426]/60 p-3 text-xs text-[#F4EDE1] border border-[#C6A56A]/30 animate-shake"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#C6A56A]" />
                <span className="font-sans leading-relaxed">{error}</span>
              </div>
            )}

            {/* Unlock Button */}
            <button
              type="submit"
              disabled={isLoading || isUnlocked || !password.trim()}
              className="group relative flex w-full min-h-[48px] items-center justify-center overflow-hidden rounded-full border border-[#C6A56A] bg-gradient-to-r from-[#461426] via-[#2d0c18] to-[#210912] px-6 py-3.5 text-xs font-serif uppercase tracking-[0.25em] text-[#F4EDE1] shadow-[0_10px_30px_rgba(33,9,18,0.7)] transition-all duration-300 hover:border-[#E5C78A] hover:text-[#FFF9EB] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border border-white border-t-transparent" />
                    <span>Unlocking Sanctuary...</span>
                  </>
                ) : isUnlocked ? (
                  <>
                    <span className="text-[#C6A56A]">✦</span>
                    <span>Welcome, Subhana</span>
                  </>
                ) : (
                  <>
                    <span>Unlock Your Surprise</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 text-[#C6A56A]" />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Hint Citation */}
          <div className="pt-2 border-t border-[#C6A56A]/15 text-center">
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className="inline-flex items-center gap-1.5 text-[10px] font-serif uppercase tracking-[0.2em] text-[#D5A1A9]/60 hover:text-[#C6A56A] transition-colors focus-visible:outline-none"
            >
              <HelpCircle className="h-3 w-3" />
              <span>{showHint ? "Hide Footnote" : "Footnote · Need A Hint?"}</span>
            </button>

            {showHint && (
              <p className="mt-3 text-xs italic text-[#C6A56A] bg-[#210912]/80 p-3 rounded-sm border border-[#C6A56A]/20 font-serif animate-fade-in leading-relaxed text-left">
                {SITE_CONFIG.passwordProtection.hint}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Atelier Fine Print */}
      <div className="absolute bottom-6 left-0 right-0 text-center">
        <p className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#D5A1A9]/40">
          Handcrafted with devotion by Tanvir for Subhana · 19 December 2026
        </p>
      </div>
    </div>
  );
}
