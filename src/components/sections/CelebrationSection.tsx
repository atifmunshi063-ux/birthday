"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { Flame, RefreshCw, ChevronDown } from "lucide-react";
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

      // Grand celebratory confetti
      confetti({
        particleCount: 140,
        spread: 85,
        origin: { y: 0.65 },
        colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426", "#ffffff"],
      });
    } else {
      setCandlesBlown(false);
    }
  };

  const triggerExtraConfetti = () => {
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 60,
      origin: { x: 0 },
      colors: ["#C6A56A", "#D5A1A9", "#461426"],
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 60,
      origin: { x: 1 },
      colors: ["#C6A56A", "#D5A1A9", "#461426"],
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
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#10090C] via-[#1d0710] to-[#14060c] text-[#F4EDE1] px-6 py-24"
    >
      {/* Warm Ambient Candlelight Spotlight */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-[750px] w-[750px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#C6A56A]/15 via-[#461426]/20 to-transparent blur-[160px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl w-full text-center space-y-12 my-auto">
        
        {/* Section Header */}
        <div className="space-y-4">
          <p className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.35em] text-[#C6A56A]">
            CHAPTER II · THE CANDLELIT SALON
          </p>

          <h2 className="font-cormorant text-4xl sm:text-6xl md:text-7xl font-normal tracking-[0.05em] text-[#F4EDE1]">
            Happy Birthday, My Beautiful Subhana
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm font-sans font-light text-[#D5A1A9]/80 tracking-wide">
            December 19th — The day the stars aligned to bring the sweetest soul into existence.
          </p>
        </div>

        {/* TIMEPIECE COUNTDOWN / CELEBRATION EXHIBIT */}
        <div className="mx-auto max-w-3xl border border-[#C6A56A]/30 bg-[#17060e]/90 p-8 sm:p-10 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-md">
          {!showCelebrationMessage ? (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-3 text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                <span>✦</span>
                <span>COUNTDOWN TO YOUR SACRED DAY · ASIA/KOLKATA</span>
                <span>✦</span>
              </div>

              {/* Haute Horlogerie Timepiece Columns */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 pt-2">
                {[
                  { label: "Days", value: timeLeft.days },
                  { label: "Hours", value: timeLeft.hours },
                  { label: "Minutes", value: timeLeft.minutes },
                  { label: "Seconds", value: timeLeft.seconds },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center border-r last:border-r-0 border-[#C6A56A]/20 py-2 sm:py-4"
                  >
                    <span className="font-cormorant text-4xl sm:text-6xl font-light text-[#E5C78A] tracking-wider">
                      {String(item.value).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#D5A1A9]/70 font-sans">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]/60 pt-2">
                TARGET · 19 DECEMBER 2026 · 00:00:00 IST
              </p>
            </div>
          ) : (
            <div className="space-y-4 py-6 animate-fade-in text-center">
              <span className="text-3xl text-[#C6A56A]">✦</span>
              <h3 className="font-cormorant text-3xl sm:text-5xl font-normal text-[#E5C78A] tracking-wide">
                It Is Your Birthday, Subhana
              </h3>
              <p className="mx-auto max-w-xl text-sm font-sans font-light text-[#F4EDE1]/85 leading-relaxed">
                {SITE_CONFIG.celebrationSection.celebrationArrivalText}
              </p>
            </div>
          )}

          {/* Interactive Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 pt-5 border-t border-[#C6A56A]/15">
            <button
              onClick={() => setForceCelebration(!forceCelebration)}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#C6A56A]/30 bg-[#210912]/80 px-4 py-1.5 text-xs font-serif uppercase tracking-[0.15em] text-[#F4EDE1] hover:border-[#C6A56A] hover:text-[#FFF9EB] transition-colors focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
            >
              <RefreshCw className="h-3 w-3 text-[#C6A56A]" />
              <span>
                {forceCelebration ? "Back To Live Countdown" : "Preview Celebration Mode"}
              </span>
            </button>
            <button
              onClick={triggerExtraConfetti}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#C6A56A]/30 bg-[#210912]/80 px-4 py-1.5 text-xs font-serif uppercase tracking-[0.15em] text-[#E5C78A] hover:border-[#C6A56A] hover:text-white transition-colors focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
            >
              <span>✦</span>
              <span>Burst Gold Confetti</span>
            </button>
          </div>
        </div>

        {/* SCULPTURAL BIRTHDAY CAKE */}
        <div className="mx-auto max-w-md space-y-6 pt-4">
          <p className="font-cormorant text-xl sm:text-2xl italic font-light text-[#F4EDE1]/90">
            {candlesBlown
              ? SITE_CONFIG.celebrationSection.blownWishText
              : SITE_CONFIG.celebrationSection.cakeSubtitle}
          </p>

          <div
            onClick={handleBlowCandles}
            className="group relative mx-auto flex h-64 w-64 cursor-pointer flex-col items-center justify-center border border-[#C6A56A]/30 bg-[#180710]/70 p-4 transition-all duration-500 hover:border-[#C6A56A] rounded-sm shadow-[0_15px_40px_rgba(0,0,0,0.7)]"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleBlowCandles();
            }}
            aria-label="Interactive birthday cake: click to blow out or light candles"
          >
            {/* Candle Flames */}
            <div className="flex gap-6 mb-1">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex flex-col items-center">
                  {!candlesBlown ? (
                    <div className="relative flex flex-col items-center animate-flicker">
                      <div className="h-6 w-3 rounded-full bg-gradient-to-t from-[#C6A56A] via-[#E5C78A] to-[#FFF9EB] shadow-[0_0_15px_rgba(198,165,106,0.9)]" />
                      <Flame className="h-3 w-3 text-[#E5C78A] -mt-1.5" />
                    </div>
                  ) : (
                    <div className="h-6 w-2 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-[#D5A1A9] italic animate-float">~</span>
                    </div>
                  )}
                  {/* Candle Stick */}
                  <div className="h-7 w-2 bg-gradient-to-b from-[#F4EDE1] via-[#D5A1A9] to-[#C6A56A] border border-white/20" />
                </div>
              ))}
            </div>

            {/* Cake Tier Top */}
            <div className="relative h-12 w-36 bg-[#F4EDE1] border-t-2 border-[#C6A56A] shadow-md flex items-center justify-around px-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#461426]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6A56A]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#461426]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6A56A]" />
            </div>

            {/* Cake Middle Tier */}
            <div className="relative h-12 w-48 bg-[#461426] border-t border-[#C6A56A]/50 shadow-lg flex items-center justify-center">
              <span className="font-serif text-[11px] font-bold tracking-[0.25em] text-[#C6A56A] uppercase">
                SUBHANA
              </span>
            </div>

            {/* Cake Base Tier */}
            <div className="relative h-14 w-56 bg-[#210912] border-b-2 border-[#C6A56A] shadow-2xl flex items-center justify-around px-4">
              <span className="text-[11px] font-serif tracking-[0.2em] text-[#E5C78A]">
                19 · 12 · 2026
              </span>
            </div>

            {/* Antique Pedestal Plate */}
            <div className="h-3 w-64 bg-gradient-to-r from-[#917237] via-[#C6A56A] to-[#917237] shadow-xl -mt-1" />
          </div>

          <button
            onClick={handleBlowCandles}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C6A56A] bg-gradient-to-r from-[#461426] to-[#210912] px-7 py-2.5 text-xs font-serif uppercase tracking-[0.2em] text-[#F4EDE1] shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
          >
            <Flame className="h-3.5 w-3.5 text-[#C6A56A]" />
            <span>
              {candlesBlown
                ? "Click To Re-Light Candles"
                : "Make A Wish & Blow Out Candles"}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <div className="relative z-10 text-center pt-8">
        <button
          onClick={scrollToNext}
          className="inline-flex flex-col items-center gap-1 text-[10px] font-serif uppercase tracking-[0.25em] text-[#D5A1A9]/60 hover:text-[#C6A56A] transition-colors focus-visible:outline-none"
        >
          <span>Chapter III · Visual Memories</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
