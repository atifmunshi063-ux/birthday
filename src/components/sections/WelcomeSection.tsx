"use client";

import React from "react";
import { Heart, Sparkles, ChevronDown } from "lucide-react";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

interface WelcomeSectionProps {
  onEnter: () => void;
}

export default function WelcomeSection({ onEnter }: WelcomeSectionProps) {
  const handleEnterClick = () => {
    // Optionally start audio smoothly if not already playing
    if (romanticAudio && !romanticAudio.getIsPlaying()) {
      romanticAudio.play(SITE_CONFIG.music.audioSrc);
    }
    onEnter();
  };

  return (
    <section
      id="welcome"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-gradient-to-b from-[#140209] via-[#240513] to-[#1a030c] px-4 py-20 text-center text-white"
    >
      {/* Cinematic subtle light spots */}
      <div
        className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-rose-600/15 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 right-1/4 h-72 w-72 sm:h-96 sm:w-96 -translate-y-1/2 rounded-full bg-amber-500/10 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* Elegant top pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-rose-950/50 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg animate-fade-in">
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300 animate-pulse" />
          <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-amber-200">
            {SITE_CONFIG.welcomeSection.preTitle}
          </span>
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300 animate-pulse" />
        </div>

        {/* Cinematic Main Heading */}
        <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-light tracking-wide text-rose-200 px-2 drop-shadow-[0_2px_15px_rgba(244,63,94,0.3)]">
          {SITE_CONFIG.welcomeSection.mainHeading}
        </h2>

        {/* Display Title with radiant golden glow */}
        <div className="py-2">
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight px-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-300 to-amber-200 drop-shadow-[0_0_35px_rgba(244,63,94,0.6)]">
              {SITE_CONFIG.welcomeSection.birthdayGreeting}
            </span>
          </h1>
        </div>

        {/* Supporting text */}
        <p className="mx-auto max-w-2xl text-xs sm:text-base md:text-xl font-light leading-relaxed text-rose-100/90 font-sans px-4">
          {SITE_CONFIG.welcomeSection.supportingText}
        </p>

        {/* Floating decorative elements */}
        <div className="flex items-center justify-center gap-4 py-2 sm:py-4">
          <span className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
          <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-rose-500 fill-rose-500 animate-pulse" />
          <span className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        </div>

        {/* CTA Enter Button */}
        <div className="pt-2 sm:pt-4">
          <button
            onClick={handleEnterClick}
            className="group relative inline-flex min-h-[48px] items-center gap-2.5 sm:gap-3 rounded-full border border-amber-400/40 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-serif font-semibold text-white shadow-[0_10px_35px_rgba(244,63,94,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_15px_45px_rgba(244,63,94,0.6)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <span>{SITE_CONFIG.welcomeSection.enterButtonText}</span>
            <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-y-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
