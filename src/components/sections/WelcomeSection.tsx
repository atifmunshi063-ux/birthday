"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";

interface WelcomeSectionProps {
  onEnter: () => void;
}

export default function WelcomeSection({ onEnter }: WelcomeSectionProps) {
  const handleEnterClick = () => {
    if (romanticAudio && !romanticAudio.getIsPlaying()) {
      romanticAudio.play(SITE_CONFIG.music.audioSrc);
    }
    onEnter();
  };

  return (
    <section
      id="welcome"
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#10090C] text-[#F4EDE1] px-6 py-20 lg:py-24"
    >
      {/* Film Grain Texture */}
      <div className="pointer-events-none absolute inset-0 bg-film-grain opacity-40 z-0" />

      {/* Decorative Atmospheric Floating Balloons Background Video (04-floating-balloons.mp4) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-25">
        <CinematicVideo
          src="/videos/04-floating-balloons.mp4"
          poster="/videos/04-floating-balloons.jpg"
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

      {/* Dramatic Overhead Spotlight and Warm Radiance */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-[800px] w-[800px] rounded-full bg-gradient-to-b from-[#C6A56A]/12 via-[#461426]/20 to-transparent blur-[160px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-10 h-[600px] w-[600px] rounded-full bg-[#210912]/40 blur-[180px]"
        aria-hidden="true"
      />

      {/* Top Editorial Bar */}
      <div className="relative z-10 mx-auto max-w-7xl w-full flex items-center justify-between border-b border-[#C6A56A]/20 pb-4">
        <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.3em] text-[#C6A56A]">
          N° 1912 · PRIVATE ATELIER ARCHIVE
        </span>
        <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#D5A1A9]/70 hidden sm:inline">
          DEDICATED TO SUBHANA
        </span>
        <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.3em] text-[#C6A56A]">
          19 DECEMBER 2026
        </span>
      </div>

      {/* Main Campaign Hero Content — Asymmetrical Editorial Composition */}
      <div className="relative z-10 mx-auto max-w-7xl w-full my-auto py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Typography Block (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <p className="text-xs sm:text-sm font-serif uppercase tracking-[0.35em] text-[#C6A56A] flex items-center gap-3">
            <span className="h-[1px] w-8 bg-[#C6A56A]" />
            <span>To The Most Beautiful Part Of My World</span>
          </p>

          <h1 className="font-cormorant text-5xl sm:text-7xl lg:text-8xl xl:text-9xl font-normal tracking-[0.03em] leading-[0.98] text-[#F4EDE1]">
            Happy Birthday, <br />
            <span className="italic font-light text-transparent bg-clip-text bg-gradient-to-r from-[#F4EDE1] via-[#E5C78A] to-[#D5A1A9] drop-shadow-[0_4px_25px_rgba(198,165,106,0.3)]">
              Subhana.
            </span>
          </h1>

          <p className="max-w-xl text-base sm:text-xl font-cormorant italic font-light text-[#F4EDE1]/85 leading-relaxed pt-2">
            &ldquo;Today is all about you, your smile, your happiness, and all the quiet wonders you deserve in this lifetime.&rdquo;
          </p>

          {/* Luxury CTA Button */}
          <div className="pt-6">
            <button
              onClick={handleEnterClick}
              className="group inline-flex min-h-[48px] items-center gap-3 rounded-full border border-[#C6A56A] bg-gradient-to-r from-[#461426] via-[#2d0c18] to-[#210912] px-8 py-4 text-xs font-serif uppercase tracking-[0.25em] text-[#F4EDE1] shadow-[0_12px_35px_rgba(33,9,18,0.7)] transition-all duration-500 hover:border-[#E5C78A] hover:text-[#FFF9EB] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
            >
              <span>{SITE_CONFIG.welcomeSection.enterButtonText}</span>
              <ArrowDown className="h-4 w-4 text-[#C6A56A] transition-transform duration-300 group-hover:translate-y-1" />
            </button>
          </div>
        </div>

        {/* Right Column: Stop-Motion Penguin Character Reference Scene (01-penguin-character-reference.mp4) */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end space-y-3">
          <div className="w-full max-w-sm sm:max-w-md">
            <CinematicVideo
              src="/videos/01-penguin-character-reference.mp4"
              poster="/videos/01-penguin-character-reference.jpg"
              aspectRatio="16/9"
              caption="Tanvir &amp; Subhana · Google Flow 3D Stop-Motion"
              borderTreatment="editorial-plate"
              rounded="xl"
              loop={true}
              autoPlay={true}
              muted={true}
              priority={true}
            />
            <div className="pt-2 flex items-center justify-between text-[9px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]/80 px-1">
              <span>FIGURE 01 · CHARACTER REFERENCE</span>
              <span>PENGUIN ATELIER</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Quote Line */}
      <div className="relative z-10 mx-auto max-w-7xl w-full flex items-center justify-between border-t border-[#C6A56A]/20 pt-4 text-[10px] font-serif uppercase tracking-[0.25em] text-[#D5A1A9]/60">
        <span>XIX · XII · MMXXVI</span>
        <span className="italic font-light">Crafted With Devotion By Tanvir</span>
        <span>SCROLL TO DISCOVER ↓</span>
      </div>
    </section>
  );
}