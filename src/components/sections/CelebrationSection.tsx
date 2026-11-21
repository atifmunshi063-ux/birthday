"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { Sparkles, Heart, Flame, RefreshCw, ChevronDown } from "lucide-react";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

export default function CelebrationSection() {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [isBirthdayReached, setIsBirthdayReached] = useState(false);
  const [forceCelebration, setForceCelebration] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);

  // Target date computation for Asia/Kolkata (UTC+5:30)
  useEffect(() => {
    const targetTimestamp = new Date(SITE_CONFIG.dates.birthdayTarget).getTime();

    const calculateTime = () => {
      const now = new Date().getTime();
      const diff = targetTimestamp - now;

      if (diff <= 0) {
        setIsBirthdayReached(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setIsBirthdayReached(false);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeLeft({
          days: Math.max(0, days),
          hours: Math.max(0, hours),
          minutes: Math.max(0, minutes),
          seconds: Math.max(0, seconds),
        });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleBlowCandles = () => {
    if (!candlesBlown) {
      setCandlesBlown(true);

      // Play soft whoosh and magical sparkle chime
      if (romanticAudio) {
        romanticAudio.playCandleBlowPuff();
      }

      // Trigger grand celebratory confetti
      confetti({
        particleCount: 140,
        spread: 85,
        origin: { y: 0.65 },
        colors: ["#f43f5e", "#fb7185", "#d4af37", "#fef08a", "#ffffff"],
      });
    } else {
      // Relight candles
      setCandlesBlown(false);
    }
  };

  const triggerExtraConfetti = () => {
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 60,
      origin: { x: 0 },
      colors: ["#f43f5e", "#fb7185", "#d4af37"],
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 60,
      origin: { x: 1 },
      colors: ["#f43f5e", "#fb7185", "#d4af37"],
    });
  };

  const showCelebrationMessage = isBirthdayReached || forceCelebration;

  const scrollToNext = () => {
    const nextEl = document.getElementById("gallery");
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="celebration"
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#1a030c] via-[#2a0616] to-[#17030b] px-4 py-20 sm:py-28 text-white flex flex-col justify-between"
    >
      {/* Decorative floating balloons in background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-12 left-4 sm:left-8 h-28 w-20 rounded-full bg-gradient-to-tr from-rose-600 to-rose-400 opacity-50 blur-[1px] animate-pulse" />
        <div className="absolute top-24 right-4 sm:right-10 h-32 w-24 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 opacity-40 blur-[1px] animate-bounce" />
        <div className="absolute top-1/3 left-1/4 h-24 w-18 rounded-full bg-gradient-to-tr from-pink-500 to-rose-300 opacity-30" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl text-center space-y-10 sm:space-y-14 my-auto">
        {/* Section Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/60 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg animate-fade-in">
          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
          <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-rose-200">
            A Milestone Of Pure Love
          </span>
          <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
        </div>

        {/* Cinematic Title with Staggered Word Reveal */}
        <div className="space-y-4">
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 px-2 drop-shadow-[0_0_35px_rgba(244,63,94,0.5)]">
            <span className="inline-block transition-transform hover:scale-105 duration-300">HAPPY</span>{" "}
            <span className="inline-block transition-transform hover:scale-105 duration-300">BIRTHDAY,</span>{" "}
            <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 transition-transform hover:scale-105 duration-300">
              SUBHANA!
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base font-sans text-rose-200/80 px-2 leading-relaxed">
            December 19th — The day the stars aligned to bring the sweetest soul into the world.
          </p>
        </div>

        {/* COUNTDOWN OR CELEBRATION BANNER */}
        <div className="mx-auto max-w-3xl rounded-3xl border border-amber-500/30 bg-gradient-to-b from-[#33081c]/85 to-[#1e0410]/85 p-5 sm:p-8 shadow-[0_15px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl">
          {!showCelebrationMessage ? (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex items-center justify-center gap-2 text-amber-300 text-xs sm:text-sm font-serif">
                <Sparkles className="h-4 w-4 animate-spin" />
                <span>{SITE_CONFIG.celebrationSection.countdownTitle} (Asia/Kolkata)</span>
              </div>

              {/* Countdown Digits Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: "Days", value: timeLeft.days },
                  { label: "Hours", value: timeLeft.hours },
                  { label: "Minutes", value: timeLeft.minutes },
                  { label: "Seconds", value: timeLeft.seconds },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-black/40 p-3 sm:p-4 shadow-inner hover:border-amber-400/40 transition-colors"
                  >
                    <span className="font-serif text-3xl sm:text-4xl md:text-5xl font-extrabold text-amber-200">
                      {String(item.value).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[10px] sm:text-xs uppercase tracking-widest text-rose-300/70 font-sans">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] sm:text-xs text-rose-300/60 font-sans">
                Target: 19 December 2026, 00:00:00 IST
              </p>
            </div>
          ) : (
            <div className="space-y-4 py-4 sm:py-6 animate-fade-in">
              <div className="inline-flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-rose-600/30 border border-rose-400 text-amber-300 mx-auto">
                <Sparkles className="h-7 w-7 sm:h-8 sm:w-8 animate-spin" />
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-amber-200">
                It&apos;s Your Birthday, Subhana! 🎉
              </h3>
              <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base text-rose-100 font-sans leading-relaxed px-2">
                {SITE_CONFIG.celebrationSection.celebrationArrivalText}
              </p>
            </div>
          )}

          {/* Interactive Toggle for Birthday Celebration preview */}
          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-4 border-t border-rose-900/40">
            <button
              onClick={() => setForceCelebration(!forceCelebration)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/40 px-3.5 py-1.5 text-xs text-rose-200 hover:text-amber-200 hover:border-amber-400/50 transition-colors focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>
                {forceCelebration ? "Back to Live Countdown" : "Preview Celebration Mode 🎉"}
              </span>
            </button>
            <button
              onClick={triggerExtraConfetti}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-950/40 px-3.5 py-1.5 text-xs text-amber-200 hover:text-white hover:border-amber-400 transition-colors focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Burst Confetti!</span>
            </button>
          </div>
        </div>

        {/* INTERACTIVE BIRTHDAY CAKE */}
        <div className="mx-auto max-w-md pt-4 sm:pt-6 space-y-5">
          <p className="font-serif text-base sm:text-lg text-rose-200 px-2">
            {candlesBlown
              ? SITE_CONFIG.celebrationSection.blownWishText
              : SITE_CONFIG.celebrationSection.cakeSubtitle}
          </p>

          {/* Handcrafted Cake with Realistic Candle Flames */}
          <div
            onClick={handleBlowCandles}
            className="group relative mx-auto flex h-60 w-60 sm:h-64 sm:w-64 cursor-pointer flex-col items-center justify-center rounded-3xl border border-rose-500/20 bg-gradient-to-b from-[#3d0b24]/40 to-transparent p-3 sm:p-4 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleBlowCandles();
            }}
            aria-label="Interactive birthday cake: click to blow out or light candles"
          >
            {/* Candle Flames with realistic flicker */}
            <div className="flex gap-5 sm:gap-6 mb-1">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex flex-col items-center">
                  {!candlesBlown ? (
                    <div className="relative flex flex-col items-center animate-flicker">
                      <div className="h-6 w-3 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_15px_rgba(251,191,36,0.9)]" />
                      <Flame className="h-3.5 w-3.5 text-amber-300 -mt-2" />
                    </div>
                  ) : (
                    <div className="h-6 w-2 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-gray-300 font-sans italic animate-float">~</span>
                    </div>
                  )}
                  {/* Candle Stick */}
                  <div className="h-6 sm:h-7 w-2 rounded-t-sm bg-gradient-to-b from-amber-200 via-rose-300 to-rose-400 border border-white/20" />
                </div>
              ))}
            </div>

            {/* Cake Tier Top */}
            <div className="relative h-12 sm:h-14 w-36 sm:w-40 rounded-t-2xl bg-gradient-to-r from-rose-300 via-pink-200 to-rose-300 border-t-2 border-amber-300 shadow-md flex items-center justify-around px-2">
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-rose-500 shadow-sm" />
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-amber-400 shadow-sm" />
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-rose-500 shadow-sm" />
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-amber-400 shadow-sm" />
            </div>

            {/* Cake Middle Tier */}
            <div className="relative h-12 sm:h-14 w-44 sm:w-52 bg-gradient-to-r from-[#591032] via-[#751642] to-[#591032] border-t-2 border-rose-400/50 shadow-lg flex items-center justify-center">
              <span className="font-serif text-[11px] sm:text-xs font-semibold tracking-widest text-amber-200 uppercase">
                Subhana ❤️
              </span>
            </div>

            {/* Cake Base Tier */}
            <div className="relative h-14 sm:h-16 w-52 sm:w-60 rounded-b-2xl bg-gradient-to-r from-[#3e0821] via-[#5c0e33] to-[#3e0821] border-b-4 border-amber-500 shadow-2xl flex items-center justify-around px-4">
              <span className="text-[11px] sm:text-xs text-amber-300/80">✨ 19 • 12 • 2026 ✨</span>
            </div>

            {/* Plate */}
            <div className="h-3 w-56 sm:w-64 rounded-full bg-gradient-to-r from-amber-400 via-yellow-100 to-amber-500 shadow-xl -mt-1" />
          </div>

          <button
            onClick={handleBlowCandles}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/50 bg-gradient-to-r from-rose-600 to-amber-500 px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-serif font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Flame className="h-4 w-4" />
            <span>
              {candlesBlown
                ? "Click to Re-Light Candles 🔥"
                : SITE_CONFIG.celebrationSection.birthdayWishPrompt}
            </span>
          </button>
        </div>
      </div>

      {/* Subtle Cinematic Scroll Down Indicator */}
      <div className="relative z-10 pt-8 pb-4 text-center">
        <button
          onClick={scrollToNext}
          className="inline-flex flex-col items-center gap-1 text-rose-300/60 hover:text-amber-200 transition-colors focus-visible:outline-none"
        >
          <span className="text-[11px] uppercase tracking-widest font-serif">Explore Memories</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
