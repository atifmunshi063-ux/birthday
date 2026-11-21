"use client";

import React, { useState } from "react";
import { Heart, Sparkles, RefreshCcw } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

export default function GiftSection() {
  const [isOpened, setIsOpened] = useState(false);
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

  return (
    <section
      id="gift"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Overhead Dramatic Antique Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[700px] w-full max-w-4xl bg-[radial-gradient(ellipse_at_top,_rgba(198,165,106,0.14)_0%,_transparent_75%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(70,20,38,0.35)_0%,_transparent_65%)]" />

      <div className="relative z-10 mx-auto max-w-4xl space-y-12 sm:space-y-16 text-center">
        {/* Curatorial Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>EPILOGUE</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>CHAPTER VI</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>THE ATELIER GIFT</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            {gift.sectionHeading}
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            {!isOpened
              ? `&ldquo;${gift.sectionSubtitle}&rdquo;`
              : "&ldquo;A lifelong promise kept in the sanctuary of my heart.&rdquo;"}
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />
        </div>

        {/* 3D VELVET PEDESTAL & GIFT CONTAINER */}
        <div className="relative mx-auto max-w-lg py-4">
          {!isOpened ? (
            /* CLOSED VELVET GIFT BOX WITH GOLD SATIN RIBBON */
            <div className="space-y-8">
              <div
                onClick={handleOpenGift}
                className="group relative mx-auto flex h-64 w-64 sm:h-72 sm:w-72 cursor-pointer flex-col items-center justify-center transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleOpenGift();
                }}
                aria-label="Unwrap your birthday surprise"
              >
                {/* Velvet Pedestal Underneath */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 h-8 w-56 sm:w-64 rounded-full bg-black/80 blur-md" />
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-3 w-48 sm:w-56 border border-[#C6A56A]/30 bg-[#15060E]" />

                {/* Shimmering Aura */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#C6A56A]/10 to-[#461426]/20 blur-xl group-hover:scale-110 transition-transform duration-500" />

                {/* Gift Box Lid with Satin Bow */}
                <div className="relative z-20 flex flex-col items-center transition-transform duration-500 group-hover:-translate-y-2">
                  {/* Antique Bow */}
                  <div className="flex items-center -mb-2 z-30">
                    <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-full border border-[#C6A56A] bg-gradient-to-br from-[#E2C974] to-[#C6A56A] shadow-md -rotate-12" />
                    <div className="h-4 w-4 rounded-full bg-[#C6A56A] border border-[#F4EDE1] z-10 -mx-1" />
                    <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-full border border-[#C6A56A] bg-gradient-to-bl from-[#E2C974] to-[#C6A56A] shadow-md rotate-12" />
                  </div>

                  {/* Lid Rect with Fine Gold Hairline */}
                  <div className="relative h-12 w-48 sm:h-14 sm:w-56 border border-[#C6A56A]/60 bg-gradient-to-r from-[#210912] via-[#461426] to-[#210912] shadow-xl flex items-center justify-center overflow-hidden">
                    {/* Vertical golden ribbon strip */}
                    <div className="h-full w-7 sm:w-8 bg-gradient-to-r from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-x border-[#C6A56A]/50 shadow-inner" />
                  </div>
                </div>

                {/* Gift Box Body */}
                <div className="relative z-10 -mt-0.5 h-36 w-44 sm:h-40 sm:w-52 border border-t-0 border-[#C6A56A]/60 bg-gradient-to-b from-[#461426] via-[#210912] to-[#10090C] shadow-2xl flex items-center justify-center overflow-hidden">
                  {/* Vertical ribbon */}
                  <div className="h-full w-7 sm:w-8 bg-gradient-to-r from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-x border-[#C6A56A]/50 shadow-inner" />
                  {/* Horizontal ribbon */}
                  <div className="absolute top-1/2 left-0 right-0 h-7 -translate-y-1/2 bg-gradient-to-b from-[#C6A56A] via-[#E2C974] to-[#C6A56A] border-y border-[#C6A56A]/50 shadow-inner" />

                  {/* Embossed Center Monogram */}
                  <div className="relative z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#F4EDE1]/80 bg-[#210912] shadow-md">
                    <span className="font-serif text-[11px] font-semibold text-[#F4EDE1]">T &amp; S</span>
                  </div>
                </div>
              </div>

              {/* Unwrap Button */}
              <div>
                <button
                  onClick={handleOpenGift}
                  className="group relative inline-flex min-h-[48px] items-center gap-3 border border-[#C6A56A] bg-[#210912] px-8 sm:px-10 py-3 text-xs sm:text-sm font-sans tracking-[0.25em] text-[#F4EDE1] uppercase shadow-[0_10px_35px_rgba(0,0,0,0.6)] transition-all duration-300 hover:bg-[#461426] hover:border-[#F4EDE1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
                >
                  <Sparkles className="h-4 w-4 text-[#C6A56A] transition-transform group-hover:rotate-45" />
                  <span>UNWRAP YOUR SURPRISE</span>
                  <Sparkles className="h-4 w-4 text-[#C6A56A] transition-transform group-hover:-rotate-45" />
                </button>
              </div>
            </div>
          ) : (
            /* OPENED SURPRISE REVEAL WITH ASCENDING EMBER HEART */
            <div className="space-y-8 animate-fade-in">
              {/* Ascending Ruby Heart Medallion */}
              <div className="mx-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-[#C6A56A] bg-gradient-to-tr from-[#72152b] via-[#461426] to-[#210912] shadow-[0_0_50px_rgba(198,165,106,0.35)] animate-bounce">
                <Heart className="h-10 w-10 sm:h-12 sm:w-12 fill-[#F4EDE1] text-[#F4EDE1]" />
              </div>

              {/* Curatorial Inscribed Plaque */}
              <div className="mx-auto max-w-2xl border border-[#C6A56A]/40 bg-[#15060E] p-8 sm:p-14 text-center shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-6">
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