"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Heart } from "lucide-react";

interface CinematicIntroProps {
  onComplete: () => void;
}

export default function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [stage, setStage] = useState<number>(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Stage 0: Initial fade-in (0s - 1.2s)
    const t1 = setTimeout(() => setStage(1), 800);
    // Stage 1: Glowing rose & particles (1.2s - 2.5s)
    const t2 = setTimeout(() => setStage(2), 2200);
    // Stage 2: Reveal "A Little World Made Just For You"
    const t3 = setTimeout(() => setStage(3), 3600);
    // Stage 3: Reveal "Subhana ❤️"
    const t4 = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(onComplete, 1000);
    }, 6000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(onComplete, 500);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0f0107] via-[#210412] to-[#0a0005] px-4 text-center transition-opacity duration-1000 ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute top-6 right-6 z-50 flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-black/40 px-4 py-1.5 text-xs font-serif text-amber-200/80 backdrop-blur-md transition-all hover:border-amber-400 hover:text-white hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <span>Skip Intro</span>
        <span className="text-[10px]">✕</span>
      </button>

      {/* Radial Atmospheric Glow */}
      <div
        className="pointer-events-none absolute h-[500px] w-[500px] rounded-full bg-rose-600/15 blur-[140px] animate-pulse"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute h-[350px] w-[350px] rounded-full bg-amber-400/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-2xl space-y-6">
        {/* Glowing Enchanted Rose SVG */}
        <div
          className={`mx-auto flex h-28 w-28 items-center justify-center transition-all duration-1000 transform ${
            stage >= 1 ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            {/* Glowing Aura Ring */}
            <div className="absolute inset-0 rounded-full bg-rose-500/30 blur-2xl animate-pulse" />

            <svg
              viewBox="0 0 100 100"
              className="relative z-10 h-20 w-20 filter drop-shadow-[0_0_15px_rgba(244,63,94,0.8)]"
            >
              {/* Blooming Rose Petals */}
              <path
                d="M50 20 C35 10 20 25 35 45 C20 40 15 60 35 65 C40 80 60 80 65 65 C85 60 80 40 65 45 C80 25 65 10 50 20 Z"
                fill="url(#roseGrad)"
              />
              <path
                d="M50 30 C42 22 32 32 42 45 C32 42 28 55 42 58 C45 68 55 68 58 58 C72 55 68 42 58 45 C68 32 58 22 50 30 Z"
                fill="#e11d48"
                opacity="0.85"
              />
              <circle cx="50" cy="45" r="7" fill="#fbbf24" />
              <defs>
                <linearGradient id="roseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#fb7185" />
                  <stop offset="50%" stop-color="#f43f5e" />
                  <stop offset="100%" stop-color="#be123c" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Text Reveal 1: "A Little World Made Just For You" */}
        <div
          className={`transition-all duration-1000 ${
            stage >= 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <p className="font-serif text-lg sm:text-2xl font-light tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-amber-200 to-rose-100">
            A Little World Made Just For You
          </p>
        </div>

        {/* Text Reveal 2: "Subhana ❤️" */}
        <div
          className={`transition-all duration-1000 delay-300 ${
            stage >= 3 ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        >
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 drop-shadow-[0_0_35px_rgba(244,63,94,0.7)]">
            Subhana ❤️
          </h1>
          <p className="mt-3 text-xs sm:text-sm font-sans tracking-widest uppercase text-rose-300/60">
            A Love Story by Tanvir
          </p>
        </div>

        {/* Floating Sparks */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <Sparkles className="h-4 w-4 text-amber-300/70 animate-pulse" />
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          <Heart className="h-4 w-4 text-rose-500 fill-rose-500 animate-bounce" />
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          <Sparkles className="h-4 w-4 text-amber-300/70 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
