"use client";

import React, { useState } from "react";
import { Gift, Heart, Sparkles, RefreshCcw } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";

export default function GiftSection() {
  const [isOpened, setIsOpened] = useState(false);
  const gift = SITE_CONFIG.finalGift;

  const handleOpenGift = () => {
    if (!isOpened) {
      setIsOpened(true);

      // Fireworks style confetti explosion
      const count = 200;
      const defaults = {
        origin: { y: 0.7 },
        colors: ["#f43f5e", "#fb7185", "#d4af37", "#fef08a", "#ffffff"],
      };

      function fire(particleRatio: number, opts: confetti.Options) {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      }

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });
      fire(0.2, {
        spread: 60,
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    }
  };

  const handleResetGift = () => {
    setIsOpened(false);
  };

  return (
    <section
      id="gift"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#1a020d] via-[#240513] to-[#0d0107] px-4 py-24 text-white"
    >
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/20 blur-[180px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl space-y-12 text-center">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-rose-950/60 px-5 py-2 backdrop-blur-md shadow-lg">
            <Gift className="h-4 w-4 text-amber-300" />
            <span className="text-xs uppercase tracking-widest font-serif text-amber-200">
              The Grand Finale
            </span>
            <Sparkles className="h-4 w-4 text-amber-300" />
          </div>

          <h2 className="font-serif text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 sm:text-5xl md:text-6xl">
            {gift.sectionHeading}
          </h2>

          <p className="mx-auto max-w-xl text-sm font-sans text-rose-200/80 sm:text-base">
            {!isOpened ? gift.sectionSubtitle : "A final promise carried across eternity."}
          </p>
        </div>

        {/* 3D GIFT BOX PRESENTATION */}
        <div className="relative mx-auto max-w-lg py-4">
          {!isOpened ? (
            /* CLOSED 3D GIFT BOX */
            <div className="space-y-8">
              <div
                onClick={handleOpenGift}
                className="group relative mx-auto flex h-64 w-64 cursor-pointer flex-col items-center justify-center transition-all duration-500 hover:scale-105 active:scale-95"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleOpenGift();
                }}
                aria-label="Open your birthday gift box"
              >
                {/* Glowing Aura Ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/20 to-rose-500/30 blur-2xl group-hover:scale-125 transition-transform duration-500" />

                {/* Gift Box Lid with Satin Bow */}
                <div className="relative z-20 flex flex-col items-center">
                  {/* Satin Bow */}
                  <div className="flex items-center -mb-2 z-30">
                    <div className="h-7 w-7 rounded-full border-2 border-amber-300 bg-gradient-to-br from-amber-300 to-amber-500 shadow-md rotate-[-25deg]" />
                    <div className="h-5 w-5 rounded-full bg-amber-400 border border-amber-200 z-10 -mx-1" />
                    <div className="h-7 w-7 rounded-full border-2 border-amber-300 bg-gradient-to-bl from-amber-300 to-amber-500 shadow-md rotate-[25deg]" />
                  </div>

                  {/* Lid Rect */}
                  <div className="relative h-14 w-52 rounded-t-xl border-2 border-amber-400/80 bg-gradient-to-r from-[#6e133d] via-[#8e194e] to-[#6e133d] shadow-lg flex items-center justify-center overflow-hidden">
                    {/* Vertical golden ribbon strip */}
                    <div className="h-full w-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border-x border-amber-500 shadow-sm" />
                  </div>
                </div>

                {/* Gift Box Base */}
                <div className="relative z-10 -mt-1 h-36 w-48 rounded-b-2xl border-2 border-t-0 border-amber-400/80 bg-gradient-to-b from-[#4a0d29] via-[#35071d] to-[#250414] shadow-2xl flex items-center justify-center overflow-hidden">
                  {/* Vertical golden ribbon */}
                  <div className="h-full w-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border-x border-amber-500 shadow-sm" />
                  {/* Horizontal ribbon */}
                  <div className="absolute top-1/2 left-0 right-0 h-7 -translate-y-1/2 bg-gradient-to-b from-amber-300 via-yellow-200 to-amber-400 border-y border-amber-500 shadow-sm" />
                </div>
              </div>

              {/* Open Button */}
              <div>
                <button
                  onClick={handleOpenGift}
                  className="group relative inline-flex items-center gap-3 rounded-full border border-amber-400/60 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 px-9 py-4 text-base font-serif font-semibold text-white shadow-[0_10px_35px_rgba(244,63,94,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_15px_45px_rgba(244,63,94,0.65)] hover:brightness-110 active:scale-95"
                >
                  <Gift className="h-5 w-5 transition-transform group-hover:rotate-12" />
                  <span>{gift.buttonText}</span>
                  <Sparkles className="h-5 w-5 text-amber-200" />
                </button>
              </div>
            </div>
          ) : (
            /* OPENED GIFT REVEAL */
            <div className="space-y-8 animate-fade-in">
              {/* Ascending Heart Animation */}
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-amber-400 bg-gradient-to-tr from-rose-700 via-rose-500 to-amber-500 shadow-[0_0_50px_rgba(244,63,94,0.8)] animate-bounce">
                <Heart className="h-12 w-12 fill-white text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]" />
              </div>

              {/* Grand Emotional Message Card */}
              <div className="mx-auto max-w-2xl rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#380720]/95 via-[#230414]/95 to-[#16020c]/95 p-8 sm:p-12 text-center shadow-[0_25px_80px_rgba(0,0,0,0.85)] backdrop-blur-xl space-y-6">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-amber-200">
                  {gift.openedHeading}
                </h3>

                <div className="space-y-4 font-serif text-base sm:text-lg text-rose-100/90 leading-relaxed italic">
                  {gift.messageBody.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="pt-6 border-t border-rose-900/60 space-y-2">
                  <p className="font-serif text-sm uppercase tracking-widest text-amber-300/80">
                    {gift.signoff}
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-200 to-amber-200">
                    {gift.senderName}
                  </p>
                </div>

                {/* Re-seal / Re-open gift button */}
                <div className="pt-4">
                  <button
                    onClick={handleResetGift}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/40 px-4 py-1.5 text-xs font-serif text-rose-300 hover:text-amber-200 transition-colors"
                  >
                    <RefreshCcw className="h-3 w-3" />
                    <span>Re-pack gift box</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CLOSING SCREEN CREDITS & SEAL */}
        <div className="pt-16 border-t border-rose-950/80 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/50 bg-[#2b0718] text-amber-300 shadow-lg">
            <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
          </div>

          <h4 className="font-serif text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-200 to-amber-200">
            {gift.closingCard}
          </h4>

          <p className="text-xs uppercase tracking-widest text-rose-300/70 font-sans">
            {gift.closingSubtitle}
          </p>

          <p className="text-[11px] text-rose-400/40 font-sans pt-2">
            Designed with infinite care, devotion, and love for Subhana • Happy Birthday ❤️
          </p>
        </div>
      </div>
    </section>
  );
}
