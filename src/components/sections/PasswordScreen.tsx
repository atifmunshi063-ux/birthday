"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AlertCircle, HelpCircle, ArrowRight, Sparkles, Lock, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";
import SecretRoomLoginModal from "@/components/secret-room/SecretRoomLoginModal";
import { AuthorizedRole } from "@/config/secretRoomAuth";
import { signInWithGoogleForMember } from "@/lib/firebase/auth";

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

  // Dedicated Tanvir & Subhana login / creation popup state
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [modalRole, setModalRole] = useState<AuthorizedRole | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const triggerCelebration = () => {
    setIsUnlocked(true);

    if (romanticAudio) {
      romanticAudio.playUnlockChime();
    }

    const count = 180;
    const defaults = {
      origin: { y: 0.6 },
      colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426", "#39DDE0", "#FF65A6"],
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

    setTimeout(() => {
      onUnlockSuccess();
    }, 1800);
  };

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
        if (typeof window !== "undefined") {
          localStorage.setItem("subhana_room_participant", "Subhana");
          localStorage.setItem("subhana_username", "subhana2009");
        }
        triggerCelebration();
      } else {
        setError(data.error || "That secret key didn't work, my love. Please try again.");
      }
    } catch {
      setError("Network or server connection issue. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (role: AuthorizedRole | null = null) => {
    setModalRole(role);
    setIsModalOpen(true);
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-x-hidden bg-[#0A0310] text-[#F4EDE1] px-4 sm:px-6 pt-10 pb-8 lg:py-0 select-none">
      {/* Background Film Grain */}
      <div className="pointer-events-none absolute inset-0 bg-film-grain opacity-40 z-0" />

      {/* Ambient Rose Petals Background Video */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-30">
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
          showControls={false}
        />
      </div>

      {/* Dramatic Atmosphere Vignette */}
      <div
        className="pointer-events-none absolute -top-40 left-1/3 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-br from-[#875BFF]/20 via-[#461426]/20 to-transparent blur-[160px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 h-[600px] w-[600px] rounded-full bg-[#E8C77D]/10 blur-[180px]"
        aria-hidden="true"
      />

      {/* Golden Expanding Shockwave upon Unlock */}
      {isUnlocked && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <div className="h-44 w-44 rounded-full bg-gradient-to-tr from-[#E8C77D] via-[#F4EDE1] to-[#FF65A6] opacity-80 blur-2xl animate-[ping_1.8s_ease-out_forwards]" />
        </div>
      )}

      {/* Main Asymmetrical Editorial Container */}
      <div className="relative z-10 mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left Editorial Art Column (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-7 text-left">
          {/* Chapter Metadata */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[10px] sm:text-xs font-sans uppercase tracking-[0.3em] text-[#E8C77D] font-bold">
              CHAPTER 01 · THE SECRET
            </span>
            <span className="h-[1px] w-12 bg-[#E8C77D]/30" />
            <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#D5A1A9]">
              SUBHANA&apos;S PRIVATE WORLD
            </span>
          </div>

          {/* Grand Headline */}
          <div className="space-y-4">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.03em] leading-[1.08] text-[#F4EDE1]">
              A Little Surprise Awaits You,{" "}
              <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#F4EDE1] via-[#E8C77D] to-[#FF65A6]">
                Subhana.
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base font-sans font-normal leading-relaxed text-[#F4EDE1]/80">
              Someone special who holds you closer than the stars has prepared a little world just for you.
              Enter with your authorized account or secret password whispered to your heart.
            </p>
          </div>

          {/* Framed Botanical Fine Art Vignette */}
          <div className="relative h-48 sm:h-64 w-full sm:w-[480px] overflow-hidden rounded-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
            <Image
              src="/photos/tanvir-subhana-1.jpg"
              alt="Tanvir and Subhana"
              fill
              className="object-cover object-[center_25%] transition-transform duration-700 hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0310] via-transparent to-transparent opacity-80" />

            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold">
              <span>PLATE 01 · DEVOTION</span>
              <span>19 · 12 · 2026</span>
            </div>
          </div>
        </div>

        {/* Right Haute Couture Unlock Column (5 cols on desktop) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#1C0E28]/95 via-[#140A1E]/95 to-[#0A0310]/98 border border-white/[0.08] p-5 sm:p-9 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] backdrop-blur-2xl space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#E8C77D] font-bold">
                PRIVATE ACCESS
              </p>
              <h2 className="font-serif text-2xl font-bold tracking-wide text-[#F4EDE1] mt-0.5">
                The Secret Key
              </h2>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E8C77D]/40 bg-[#E8C77D]/10 shadow-inner">
              <span className="text-sm font-serif text-[#E8C77D]">✦</span>
            </div>
          </div>

          {/* SECTION 1: GOOGLE SIGN IN */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleOpenModal(null)}
              disabled={isGoogleLoading || isLoading || isUnlocked}
              className="w-full flex items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10 px-4 py-3 text-xs font-sans uppercase tracking-wider text-[#F4EDE1] transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer font-bold"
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
              <span>{isGoogleLoading ? "Connecting..." : "Continue with Google"}</span>
            </button>
          </div>

          {/* SECTION 2: CHOOSE ACCOUNT (TANVIR OR SUBHANA) */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-3">
              <div className="h-[1px] flex-1 bg-white/10" />
              <span className="text-[10px] uppercase font-sans tracking-[0.2em] text-[#D5A1A9]">
                OR CHOOSE YOUR ACCOUNT
              </span>
              <div className="h-[1px] flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Tanvir Button */}
              <button
                type="button"
                onClick={() => handleOpenModal("Tanvir")}
                className="group relative flex flex-col items-center justify-center rounded-2xl border border-[#39DDE0]/30 bg-gradient-to-b from-[#112A32] via-[#0E1D24] to-[#0A0310] p-3 transition-all hover:scale-[1.02] hover:border-[#39DDE0] hover:shadow-[0_0_20px_rgba(57,221,224,0.25)] text-center cursor-pointer"
              >
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">🤴</span>
                <span className="text-xs font-sans font-bold text-[#F4EDE1]">Login as Tanvir</span>
                <span className="text-[10px] font-mono text-[#39DDE0] mt-0.5 font-bold bg-[#39DDE0]/10 px-2 py-0.5 rounded-full border border-[#39DDE0]/30">
                  tanvir2009
                </span>
              </button>

              {/* Subhana Button */}
              <button
                type="button"
                onClick={() => handleOpenModal("Subhana")}
                className="group relative flex flex-col items-center justify-center rounded-2xl border border-[#FF65A6]/30 bg-gradient-to-b from-[#331326] via-[#210C19] to-[#0A0310] p-3 transition-all hover:scale-[1.02] hover:border-[#FF65A6] hover:shadow-[0_0_20px_rgba(255,101,166,0.25)] text-center cursor-pointer"
              >
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">👸</span>
                <span className="text-xs font-sans font-bold text-[#F4EDE1]">Login as Subhana</span>
                <span className="text-[10px] font-mono text-[#FF65A6] mt-0.5 font-bold bg-[#FF65A6]/10 px-2 py-0.5 rounded-full border border-[#FF65A6]/30">
                  subhana2009
                </span>
              </button>
            </div>
          </div>

          {/* SECTION 3: SECRET PHRASE UNLOCK FORM */}
          <div className="pt-2">
            <div className="flex items-center gap-3 pb-3">
              <div className="h-[1px] flex-1 bg-white/10" />
              <span className="text-[10px] uppercase font-sans tracking-[0.2em] text-[#D5A1A9]">
                OR ENTER SECRET PHRASE
              </span>
              <div className="h-[1px] flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="Enter your secret password (forever1912)"
                    disabled={isLoading || isUnlocked}
                    className="w-full rounded-2xl border border-white/15 bg-[#0B0410] px-4 py-3 text-xs sm:text-sm font-sans tracking-wider text-[#F4EDE1] placeholder:text-white/30 focus:border-[#E8C77D] focus:outline-none focus:ring-1 focus:ring-[#E8C77D]/40 transition-all"
                    aria-label="Secret password"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-2xl bg-rose-950/70 p-3 text-xs text-[#F4EDE1] border border-rose-500/40 animate-shake"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span className="font-sans leading-relaxed">{error}</span>
                </div>
              )}

              {/* Unlock Button */}
              <button
                type="submit"
                disabled={isLoading || isUnlocked || !password.trim()}
                className="group relative flex w-full min-h-[44px] items-center justify-center overflow-hidden rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#E8C77D] px-6 py-2.5 text-xs font-sans uppercase tracking-[0.2em] text-[#130B20] font-bold shadow-lg transition-all duration-300 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#130B20]" />
                      <span>Unlocking Sanctuary...</span>
                    </>
                  ) : isUnlocked ? (
                    <>
                      <span className="text-[#130B20]">✦</span>
                      <span>Welcome, Subhana</span>
                    </>
                  ) : (
                    <>
                      <span>Unlock Your Surprise</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 text-[#130B20]" />
                    </>
                  )}
                </span>
              </button>
            </form>
          </div>

          {/* Hint Citation */}
          <div className="pt-2 border-t border-white/10 text-center">
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className="inline-flex items-center gap-1.5 text-[10px] font-sans uppercase tracking-[0.2em] text-[#D5A1A9] hover:text-[#E8C77D] transition-colors focus-visible:outline-none cursor-pointer"
            >
              <HelpCircle className="h-3 w-3" />
              <span>{showHint ? "Hide Footnote" : "Footnote · Need A Hint?"}</span>
            </button>

            {showHint && (
              <p className="mt-3 text-xs italic text-[#E8C77D] bg-black/60 p-3 rounded-xl border border-white/10 font-sans animate-fade-in leading-relaxed text-left">
                {SITE_CONFIG.passwordProtection.hint}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* DEDICATED TANVIR & SUBHANA LOGIN & PASSWORD MANAGEMENT POPUP */}
      <SecretRoomLoginModal
        isOpen={isModalOpen}
        initialRole={modalRole}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(_user, _role, _profile) => {
          setIsModalOpen(false);
          triggerCelebration();
        }}
      />

      {/* Bottom Atelier Fine Print */}
      <div className="relative z-10 mt-8 lg:mt-0 lg:absolute lg:bottom-6 lg:left-0 lg:right-0 text-center px-2">
        <p className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#D5A1A9]/40">
          Handcrafted with devotion by Tanvir for Subhana · 19 December 2026
        </p>
      </div>
    </div>
  );
}
