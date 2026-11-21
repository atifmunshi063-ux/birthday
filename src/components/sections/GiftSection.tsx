"use client";

import React, { useState } from "react";
import { Gift, Heart, Sparkles, RefreshCcw } from "lucide-react";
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

      // Grand multi-directional fireworks confetti explosion
      const count = 250;
      const defaults = {
        origin: { y: 0.65 },
        colors: ["#f43f5e", "#fb7185", "#d4af37", "#fef08a", "#ffffff"],
      };

      function fire(particleRatio: number, opts: confetti.Options) {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      }

      fire(0.25, { spread: 30, startVelocity: 60 });
      fire(0.2, { spread: 65 });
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
      className="relative min-h-screen w-full bg-gradient-to-b from-[#1a020d] via-[#240513] to-[#0d0107] px-4 py-20 sm:py-28 text-white"
    >
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/20 blur-[180px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl space-y-10 sm:space-y-14 text-center">
        {/* Header */}
        <div className="space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-rose-950/60 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg animate-fade-in">
            <Gift className="h-4 w-4 text-amber-300" />
            <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-amber-200">
              The Grand Finale
            </span>
            <Sparkles className="h-4 w-4 text-amber-300" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 px-2 drop-shadow-[0_0_30px_rgba(244,63,94,0.5)]">
            {gift.sectionHeading}
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-sans text-rose-200/80 px-2 leading-relaxed">
            {!isOpened ? gift.sectionSubtitle : "A final promise carried across eternity."}
          </p>
        </div>

        {/* 3D GIFT BOX PRESENTATION */}
        <div className="relative mx-auto max-w-lg py-2 sm:py-4 perspective-1000">
          {!isOpened ? (
            /* CLOSED 3D GIFT BOX */
            <div className="space-y-6 sm:space-y-8">
              <div
                onClick={handleOpenGift}
                className="group relative mx-auto flex h-60 w-60 sm:h-64 sm:w-64 cursor-pointer flex-col items-center justify-center transition-all duration-500 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-3xl"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleOpenGift();
                }}
                aria-label="Open your birthday gift box"
              >
                {/* Glowing Aura Ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/25 to-rose-500/35 blur-2xl group-hover:scale-125 transition-transform duration-500" />

                {/* Gift Box Lid with Satin Bow */}
                <div className="relative z-20 flex flex-col items-center transition-transform duration-500 group-hover:-translate-y-1">
                  {/* Satin Bow */}
                  <div className="flex items-center -mb-2 z-30">
                    <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-full border-2 border-amber-300 bg-gradient-to-br from-amber-300 to-amber-500 shadow-md rotate-[-25deg] animate-pulse" />
                    <div className="h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-amber-400 border border-amber-200 z-10 -mx-1" />
                    <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-full border-2 border-amber-300 bg-gradient-to-bl from-amber-300 to-amber-500 shadow-md rotate-[25deg] animate-pulse" />
                  </div>

                  {/* Lid Rect with 3D drop shadow */}
                  <div className="relative h-12 w-44 sm:h-14 sm:w-52 rounded-t-xl border-2 border-amber-400/80 bg-gradient-to-r from-[#6e133d] via-[#8e194e] to-[#6e133d] shadow-[0_8px_20px_rgba(0,0,0,0.5)] flex items-center justify-center overflow-hidden">
                    {/* Vertical golden ribbon strip */}
                    <div className="h-full w-7 sm:w-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border-x border-amber-500 shadow-sm" />
                  </div>
                </div>

                {/* Gift Box Base */}
                <div className="relative z-10 -mt-1 h-32 w-40 sm:h-36 sm:w-48 rounded-b-2xl border-2 border-t-0 border-amber-400/80 bg-gradient-to-b from-[#4a0d29] via-[#35071d] to-[#250414] shadow-2xl flex items-center justify-center overflow-hidden">
                  {/* Vertical golden ribbon */}
                  <div className="h-full w-7 sm:w-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border-x border-amber-500 shadow-sm" />
                  {/* Horizontal ribbon */}
                  <div className="absolute top-1/2 left-0 right-0 h-6 sm:h-7 -translate-y-1/2 bg-gradient-to-b from-amber-300 via-yellow-200 to-amber-400 border-y border-amber-500 shadow-sm" />
                </div>
              </div>

              {/* Open Button */}
              <div>
                <button
                  onClick={handleOpenGift}
                  className="group relative inline-flex min-h-[48px] items-center gap-3 rounded-full border border-amber-400/60 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 px-7 sm:px-9 py-3 sm:py-4 text-sm sm:text-base font-serif font-semibold text-white shadow-[0_10px_35px_rgba(244,63,94,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_15px_45px_rgba(244,63,94,0.65)] hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <Gift className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:rotate-12" />
                  <span>{gift.buttonText}</span>
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-200" />
                </button>
              </div>
            </div>
          ) : (
            /* OPENED GIFT REVEAL WITH ASCENDING HEART */
            <div className="space-y-6 sm:space-y-8 animate-fade-in">
              {/* Ascending Radiant Heart */}
              <div className="mx-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-tr from-rose-700 via-rose-500 to-amber-500 shadow-[0_0_50px_rgba(244,63,94,0.9)] animate-bounce">
                <Heart className="h-10 w-10 sm:h-12 sm:w-12 fill-white text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]" />
              </div>

              {/* Grand Emotional Message Card */}
              <div className="mx-auto max-w-2xl rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#380720]/95 via-[#230414]/95 to-[#16020c]/95 p-6 sm:p-12 text-center shadow-[0_25px_80px_rgba(0,0,0,0.85)] backdrop-blur-xl space-y-5 sm:space-y-6">
                <h3 className="font-serif text-xl sm:text-3xl font-bold text-amber-200">
                  {gift.openedHeading}
                </h3>

                <div className="space-y-3 sm:space-y-4 font-serif text-sm sm:text-lg text-rose-100/90 leading-relaxed italic">
                  {gift.messageBody.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="pt-4 sm:pt-6 border-t border-rose-900/60 space-y-1.5 sm:space-y-2">
                  <p className="font-serif text-xs sm:text-sm uppercase tracking-widest text-amber-300/80">
                    {gift.signoff}
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-200 to-amber-200">
                    {gift.senderName}
                  </p>
                </div>

                {/* Re-seal / Re-open gift button */}
                <div className="pt-2 sm:pt-4">
                  <button
                    onClick={handleResetGift}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/40 px-4 py-1.5 text-xs font-serif text-rose-300 hover:text-amber-200 hover:border-amber-400/50 transition-colors focus-visible:ring-2 focus-visible:ring-amber-300"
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
        <div className="pt-12 sm:pt-16 border-t border-rose-950/80 space-y-3 sm:space-y-4">
          <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-amber-400/50 bg-[#2b0718] text-amber-300 shadow-lg">
            <Heart className="h-5 w-5 sm:h-6 sm:w-6 fill-rose-500 text-rose-500" />
          </div>

          <h4 className="font-serif text-xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-200 to-amber-200 px-2">
            {gift.closingCard}
          </h4>

          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-rose-300/70 font-sans">
            {gift.closingSubtitle}
          </p>

          <p className="text-[10px] sm:text-[11px] text-rose-400/40 font-sans pt-2">
            Designed with infinite care, devotion, and love for Subhana • Happy Birthday ❤️
          </p>
        </div>
      </div>
    </section>
  );
}
