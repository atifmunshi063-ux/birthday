"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import CinematicVideo from "@/components/ui/CinematicVideo";

interface CinematicIntroProps {
  onComplete: () => void;
}

export default function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [stage, setStage] = useState<number>(1);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // Choreographed cinematic timeline
    const t2 = setTimeout(() => setStage(2), 1200); // 2: Title reveal "A Little World Made Just For You"
    const t3 = setTimeout(() => setStage(3), 2600); // 3: Climax reveal "SUBHANA"
    const t4 = setTimeout(() => {
      setIsFadingOut(true);
      const t5 = setTimeout(onComplete, 900);
      timersRef.current.push(t5);
    }, 5600);

    timersRef.current = [t2, t3, t4];

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [onComplete]);

  const handleSkip = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setIsFadingOut(true);
    const t = setTimeout(onComplete, 300);
    timersRef.current.push(t);
  };

  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#10090C] px-6 text-center transition-opacity duration-1000 ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background Film Grain */}
      <div className="pointer-events-none absolute inset-0 bg-film-grain opacity-40 z-10" />

      {/* Ambient Rose Petals Video Background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-30 mix-blend-screen filter saturate-125">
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
          showControls={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10090C] via-[#10090C]/60 to-[#10090C]" />
      </div>

      {/* Dramatic Moving Overhead Spotlight */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[750px] w-[750px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#C6A56A]/10 via-[#461426]/20 to-transparent blur-[160px] animate-pulse"
        aria-hidden="true"
      />

      {/* Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 right-5 sm:top-8 sm:right-8 z-50 flex min-h-[40px] items-center gap-2 rounded-full border border-[#C6A56A]/30 bg-black/50 px-4 sm:px-5 py-2 text-xs font-serif tracking-[0.2em] uppercase text-[#F4EDE1]/90 backdrop-blur-md transition-all hover:border-[#C6A56A] hover:text-white hover:bg-black/70 focus-visible:ring-1 focus-visible:ring-[#C6A56A] cursor-pointer"
      >
        <span>Skip Intro</span>
        <span className="text-[10px] text-[#C6A56A]">✦</span>
      </button>

      {/* Central Composition */}
      <div className="relative z-20 mx-auto max-w-3xl space-y-5 sm:space-y-8 flex flex-col items-center">
        {/* Cinematic Botanical Art Plate */}
        <div
          className={`relative h-48 w-36 sm:h-72 sm:w-56 overflow-hidden rounded-sm border border-[#C6A56A]/40 shadow-[0_20px_60px_rgba(0,0,0,0.9)] transition-all duration-1000 ${
            stage >= 1
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 translate-y-6"
          }`}
        >
          <Image
            src="/editorial/cinematic-rose.svg"
            alt="Cinematic Botanical Rose"
            fill
            className="object-cover transition-transform duration-[8000ms] ease-out scale-105"
            priority
          />
          {/* Subtle light vignette sheen */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#10090C] via-transparent to-transparent opacity-60" />
        </div>

        {/* Studio / Atelier Stamp */}
        <div
          className={`transition-all duration-1000 ${
            stage >= 1 ? "opacity-80 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <p className="text-[10px] sm:text-[11px] font-serif uppercase tracking-[0.35em] text-[#C6A56A]">
            AN ATELIER LOVE STORY · FOR SUBHANA
          </p>
        </div>

        {/* Title Sequence */}
        <div className="space-y-3">
          <p
            className={`font-serif text-lg sm:text-2xl font-light tracking-[0.2em] uppercase text-[#F4EDE1] transition-all duration-1000 ${
              stage >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            A Little World Made Just For You
          </p>

          <h1
            className={`font-cormorant text-5xl sm:text-7xl md:text-8xl font-normal tracking-[0.1em] text-transparent bg-clip-text bg-gradient-to-r from-[#F4EDE1] via-[#E5C78A] to-[#D5A1A9] transition-all duration-1000 delay-200 drop-shadow-[0_2px_20px_rgba(198,165,106,0.3)] ${
              stage >= 3 ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            SUBHANA
          </h1>
        </div>

        {/* Director Note */}
        <div
          className={`transition-all duration-1000 delay-300 ${
            stage >= 3 ? "opacity-75 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-10 bg-[#C6A56A]/40" />
            <p className="text-xs font-serif tracking-[0.25em] uppercase text-[#D5A1A9]">
              With Eternal Devotion · Tanvir
            </p>
            <span className="h-[1px] w-10 bg-[#C6A56A]/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
