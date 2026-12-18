"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Heart, Sparkles, RefreshCcw, Gift as GiftIcon, Smile } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";

export default function GiftSection() {
  const [isOpened, setIsOpened] = useState(false);
  const [showHugAnimation, setShowHugAnimation] = useState(false);
  const gift = SITE_CONFIG.finalGift;

  const handleOpenGift = () => {
    if (!isOpened) {
      setIsOpened(true);

      // Play triumphant romantic gift fanfare
      if (romanticAudio) {
        romanticAudio.playGiftFanfare();
      }

      // Grand fireworks confetti explosion with gold, cream & wine
      const count = 260;
      const defaults = {
        origin: { y: 0.62 },
        colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426", "#72152b"],
      };

      function fire(particleRatio: number, opts: confetti.Options) {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      }

      fire(0.25, { spread: 35, startVelocity: 60 });
      fire(0.2, { spread: 70 });
      fire(0.35, { spread: 110, decay: 0.91, scalar: 0.8 });
      fire(0.1, { spread: 130, startVelocity: 30, decay: 0.92, scalar: 1.2 });
      fire(0.1, { spread: 130, startVelocity: 50 });
    }
  };

  const handleResetGift = () => {
    setIsOpened(false);
  };

  const triggerVirtualHug = () => {
    setShowHugAnimation(true);
    if (romanticAudio) {
      romanticAudio.playCinematicSweep();
      setTimeout(() => {
        romanticAudio?.playWhisperChime();
      }, 350);
    }
    confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.7 },
      colors: ["#fb7185", "#C6A56A", "#fff", "#461426"],
    });

    setTimeout(() => {
      setShowHugAnimation(false);
    }, 5500);
  };

  return (
    <section
      id="gift"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Overhead Dramatic Antique Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[700px] w-full max-w-4xl bg-[radial-gradient(ellipse_at_top,_rgba(198,165,106,0.14)_0%,_transparent_75%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(70,20,38,0.35)_0%,_transparent_65%)]" />

      <div className="relative z-10 mx-auto max-w-5xl space-y-12 sm:space-y-16 text-center">
        {/* Curatorial Header */}
        <div className="space-y-4">
          <div className="inline-flex flex-wrap justify-center items-center gap-x-3 gap-y-1 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.25em] sm:tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>EPILOGUE</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>CHAPTER 07</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>THE FINAL SURPRISE</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            {gift.sectionHeading}
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            {!isOpened
              ? `“${gift.sectionSubtitle}”`
              : "“A lifelong promise kept in the sanctuary of my heart.”"}
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />
        </div>

        {/* 3D VELVET PEDESTAL & GIFT CONTAINER */}
        <div className="relative mx-auto max-w-4xl py-4 space-y-10">
          {!isOpened ? (
            /* CLOSED GIFT: Video 05 (Penguins Opening Box Wide) + Velvet Pedestal */
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left: 05-gift-opening-couple-wide.mp4 */}
              <div className="md:col-span-6 flex flex-col items-center">
                <div className="w-full max-w-md border border-[#C6A56A]/30 p-2 bg-[#15060E] rounded-xl shadow-2xl">
                  <CinematicVideo
                    src="/videos/05-gift-opening-couple-wide.mp4"
                    poster="/videos/05-gift-opening-couple-wide.jpg"
                    aspectRatio="16/9"
                    caption="Penguins Opening Gift Box · Wide Shot"
                    borderTreatment="none"
                    rounded="lg"
                    loop={true}
                    autoPlay={true}
                    muted={true}
                  />
                  <div className="pt-2 flex items-center justify-between text-[9px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]/75 px-1">
                    <span>FIGURE 05 · STOP-MOTION FILM</span>
                    <span>COUPLE WIDE SHOT</span>
                  </div>
                </div>
              </div>

              {/* Right: 3D Velvet Pedestal Box & Unwrap Button */}
              <div className="md:col-span-6 flex flex-col items-center space-y-6">
                <div
                  onClick={handleOpenGift}
                  className="group relative flex h-56 w-56 sm:h-64 sm:w-64 cursor-pointer flex-col items-center justify-center transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") handleOpenGift();
                  }}
                  aria-label="Unwrap your birthday surprise"
                >
                  {/* Velvet Pedestal Underneath */}
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 h-8 w-56 rounded-full bg-black/80 blur-md" />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-3 w-48 border border-[#C6A56A]/30 bg-[#15060E]" />

                  {/* Shimmering Aura */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#C6A56A]/10 to-[#461426]/20 blur-xl group-hover:scale-110 transition-transform duration-500" />

                  {/* Gift Box Lid with Satin Bow */}
                  <div className="relative z-20 flex flex-col items-center transition-transform duration-500 group-hover:-translate-y-2">
                    <div className="flex items-center -mb-2 z-30">
                      <div className="h-6 w-6 rounded-full border border-[#C6A56A] bg-gradient-to-br from-[#E2C974] to-[#C6A56A] shadow-md -rotate-12" />
                      <div className="h-4 w-4 rounded-full bg-[#C6A56A] border border-[#F4EDE1] z-10 -mx-1" />
                      <div className="h-6 w-6 rounded-full border border-[#C6A56A] bg-gradient-to-bl from-[#E2C974] to-[#C6A56A] shadow-md rotate-12" />
                    </div>

                    <div className="relative h-12 w-48 border border-[#C6A56A]/60 bg-gradient-to-r from-[#210912] via-[#461426] to-[#210912] shadow-xl flex items-center justify-center overflow-hidden">
                      <div className="h-full w-7 bg-gradient-to-r from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-x border-[#C6A56A]/50 shadow-inner" />
                    </div>
                  </div>

                  {/* Gift Box Body */}
                  <div className="relative z-10 -mt-0.5 h-32 w-44 border border-t-0 border-[#C6A56A]/60 bg-gradient-to-b from-[#461426] via-[#210912] to-[#10090C] shadow-2xl flex items-center justify-center overflow-hidden">
                    <div className="h-full w-7 bg-gradient-to-r from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-x border-[#C6A56A]/50 shadow-inner" />
                    <div className="absolute top-1/2 left-0 right-0 h-6 -translate-y-1/2 bg-gradient-to-b from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-y border-[#C6A56A]/50 shadow-inner" />
                    <div className="relative z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EDE1]/80 bg-[#210912] shadow-md">
                      <span className="font-serif text-[10px] font-semibold text-[#F4EDE1]">T &amp; S</span>
                    </div>
                  </div>
                </div>

                {/* Unwrap Button */}
                <button
                  onClick={handleOpenGift}
                  className="group relative inline-flex min-h-[48px] items-center gap-3 border border-[#C6A56A] bg-[#210912] px-8 py-3 text-xs sm:text-sm font-sans tracking-[0.25em] text-[#F4EDE1] uppercase shadow-[0_10px_35px_rgba(0,0,0,0.6)] transition-all duration-300 hover:bg-[#461426] hover:border-[#F4EDE1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
                >
                  <Sparkles className="h-4 w-4 text-[#C6A56A] transition-transform group-hover:rotate-45" />
                  <span>UNWRAP YOUR SURPRISE</span>
                  <Sparkles className="h-4 w-4 text-[#C6A56A] transition-transform group-hover:-rotate-45" />
                </button>
              </div>
            </div>
          ) : (
            /* OPENED SURPRISE: Video 08 (Heart Emerging Close-Up) + Dedicated Letter */
            <div className="space-y-8 animate-fade-in">
              {/* Grand Stop-Motion Finale: 08-gift-opening-heart-closeup.mp4 */}
              <div className="mx-auto max-w-xl border border-[#C6A56A]/40 p-2 sm:p-3 bg-[#15060E] rounded-xl shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
                <CinematicVideo
                  src="/videos/08-gift-opening-heart-closeup.mp4"
                  poster="/videos/08-gift-opening-heart-closeup.jpg"
                  aspectRatio="16/9"
                  caption="Glowing Heart Emerges From The Box · Grand Finale"
                  borderTreatment="none"
                  rounded="lg"
                  loop={true}
                  autoPlay={true}
                  muted={true}
                  priority={true}
                />
                <div className="pt-2 flex items-center justify-between text-[9px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]/80 px-2">
                  <span>FIGURE 08 · GRAND FINALE SURPRISE</span>
                  <span>GLOWING HEART CLOSE-UP</span>
                </div>
              </div>

              {/* Curatorial Inscribed Plaque */}
              <div className="mx-auto max-w-2xl border border-[#C6A56A]/40 bg-[#15060E] p-5 sm:p-14 text-center shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-6">
                <div className="inline-block border-b border-[#C6A56A]/20 pb-2 text-[10px] sm:text-[11px] tracking-[0.3em] text-[#C6A56A] uppercase font-sans">
                  ETERNAL DEDICATION
                </div>

                <h3 className="font-serif text-2xl sm:text-4xl text-[#F4EDE1] font-normal">
                  {gift.openedHeading}
                </h3>

                <div className="space-y-4 font-serif text-sm sm:text-lg text-[#F4EDE1]/85 leading-relaxed italic">
                  {gift.messageBody.map((paragraph, idx) => (
                    <p key={idx}>&ldquo;{paragraph}&rdquo;</p>
                  ))}
                </div>

                <div className="pt-6 border-t border-[#C6A56A]/20 space-y-2">
                  <p className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#C6A56A]">
                    {gift.signoff}
                  </p>
                  <p className="font-handwriting text-3xl sm:text-4xl text-[#F4EDE1] font-bold">
                    {gift.senderName}
                  </p>
                  <p className="text-[10px] text-[#D5A1A9]/60 font-sans tracking-widest pt-1">
                    19 DECEMBER 2026 · ETERNALLY YOURS
                  </p>
                </div>

                {/* Re-wrap Button */}
                <div className="pt-3">
                  <button
                    onClick={handleResetGift}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#C6A56A]/30 bg-[#10090C] px-4 py-1.5 text-xs font-serif text-[#D5A1A9] hover:text-[#C6A56A] hover:border-[#C6A56A] transition-colors"
                  >
                    <RefreshCcw className="h-3 w-3" />
                    <span>Re-wrap the surprise</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: CSS-BASED PENGUIN VIRTUAL HUG CARD */}
          <div className="mx-auto max-w-lg border border-[#C6A56A]/25 bg-[#15060E]/90 p-4 sm:p-6 rounded-xl shadow-xl text-center space-y-4">
            <div className="flex items-center justify-between border-b border-[#C6A56A]/15 pb-2 text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
              <span>PENGUIN LOVE ATELIER</span>
              <span>VIRTUAL HUG</span>
            </div>

            <p className="font-serif italic text-sm text-[#F4EDE1]/90">
              Whenever you need warmth or a reminder of how fiercely you are adored:
            </p>

            <button
              onClick={triggerVirtualHug}
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A56A] bg-gradient-to-r from-[#461426] via-[#2b0818] to-[#210912] px-6 py-2.5 text-xs font-serif uppercase tracking-[0.2em] text-[#F4EDE1] shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Heart className="h-4 w-4 fill-[#C6A56A] text-[#C6A56A] animate-pulse" />
              <span>Receive A Warm Penguin Hug From Tanvir</span>
            </button>

            {/* Hug Animation Modal / Float */}
            {showHugAnimation && (
              <div className="mt-4 p-5 border border-[#C6A56A]/50 bg-gradient-to-b from-[#210912] to-[#15060E] rounded-xl animate-fade-in space-y-3 shadow-2xl border-l-4 border-l-[#C6A56A]">
                <div className="flex items-center justify-center gap-4 py-2">
                  {/* Tanvir Penguin Avatar */}
                  <div className="flex flex-col items-center">
                    <span className="text-4xl animate-penguin-float inline-block">🐧</span>
                    <span className="text-[9px] font-sans uppercase text-[#C6A56A] font-semibold mt-1">
                      Tanvir (Bow Tie &amp; Pin)
                    </span>
                  </div>

                  <span className="text-3xl text-[#C6A56A] animate-pulse">❤️</span>

                  {/* Subhana Penguin Avatar */}
                  <div className="flex flex-col items-center">
                    <span className="text-4xl animate-penguin-tilt inline-block">🐧</span>
                    <span className="text-[9px] font-sans uppercase text-[#D5A1A9] font-semibold mt-1">
                      Subhana (Ribbon &amp; Flower)
                    </span>
                  </div>
                </div>

                <p className="font-handwriting text-2xl sm:text-3xl text-[#F4EDE1] font-bold">
                  Wrapped tightly in Tanvir&apos;s warmest hug!
                </p>
                <p className="text-xs font-serif italic text-[#D5A1A9] leading-relaxed max-w-md mx-auto">
                  &ldquo;No distance, quiet night, or cold winter can ever diminish the eternal warmth my heart holds for you, Subhana. You are loved beyond words.&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* CLOSING COLOPHON & ATELIER EMBLEM */}
        <div className="pt-16 sm:pt-20 border-t border-[#C6A56A]/20 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C6A56A]/50 bg-[#15060E] text-[#C6A56A]">
            <span className="font-serif text-sm font-semibold">T &amp; S</span>
          </div>

          <h4 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4EDE1]">
            {gift.closingCard}
          </h4>

          <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#C6A56A] font-sans">
            {gift.closingSubtitle}
          </p>

          <p className="text-[10px] text-[#D5A1A9]/60 font-serif italic pt-1 max-w-md mx-auto">
            &ldquo;Crafted with infinite reverence, devotion, and love for Subhana. May every tomorrow shine as brightly as your smile.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}