"use client";

import React, { useState, useEffect } from "react";
import { Mail, Heart, Feather, X, Eye, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

export default function LoveLetterSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [displayedParagraphs, setDisplayedParagraphs] = useState<string[]>([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  const letter = SITE_CONFIG.loveLetter;
  const fullParagraphs = letter.paragraphs;

  const handleOpenEnvelope = () => {
    if (!isOpen) {
      setIsOpen(true);
      setDisplayedParagraphs([]);
      setCurrentParagraphIndex(0);
      setCurrentCharIndex(0);
      setIsTypingComplete(false);

      // Play soft wax seal break sound effect
      if (romanticAudio) {
        romanticAudio.playWaxSealSound();
      }

      // Stardust confetti
      confetti({
        particleCount: 50,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#fef08a", "#fb7185", "#d4af37"],
      });
    }
  };

  const handleCloseEnvelope = () => {
    setIsOpen(false);
    setIsTypingComplete(false);
    setDisplayedParagraphs([]);
  };

  const handleSkipTyping = () => {
    setDisplayedParagraphs(fullParagraphs);
    setIsTypingComplete(true);
  };

  // Typewriter effect progressive loop
  useEffect(() => {
    if (!isOpen || isTypingComplete) return;

    if (currentParagraphIndex >= fullParagraphs.length) {
      setIsTypingComplete(true);
      return;
    }

    const currentTarget = fullParagraphs[currentParagraphIndex];

    if (currentCharIndex < currentTarget.length) {
      const timeout = setTimeout(() => {
        setDisplayedParagraphs((prev) => {
          const next = [...prev];
          const typedSoFar = currentTarget.slice(0, currentCharIndex + 1);
          next[currentParagraphIndex] = typedSoFar;
          return next;
        });
        setCurrentCharIndex((prev) => prev + 1);
      }, 16); // Fast, fluid typing speed

      return () => clearTimeout(timeout);
    } else {
      // Completed current paragraph, move to next
      const pause = setTimeout(() => {
        setCurrentParagraphIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, 180);

      return () => clearTimeout(pause);
    }
  }, [isOpen, isTypingComplete, currentParagraphIndex, currentCharIndex, fullParagraphs]);

  return (
    <section
      id="letter"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#16020c] via-[#240513] to-[#18020d] px-4 py-20 sm:py-28 text-white"
    >
      {/* Background glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/15 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl text-center space-y-8 sm:space-y-10">
        {/* Section Header */}
        <div className="space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/60 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg animate-fade-in">
            <Feather className="h-4 w-4 text-amber-300" />
            <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-rose-200">
              Straight From The Heart
            </span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 px-2">
            A Letter From Tanvir 💌
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-sans text-rose-200/80 px-2">
            {isOpen ? "A private message penned just for your eyes." : letter.envelopeSubtitle}
          </p>
        </div>

        {/* ENVELOPE / LETTER CONTAINER */}
        <div className="relative mx-auto max-w-2xl pt-2 sm:pt-4 perspective-1000">
          {!isOpen ? (
            /* CLOSED 3D ENVELOPE */
            <div
              onClick={handleOpenEnvelope}
              className="group relative mx-auto w-full max-w-lg cursor-pointer transition-all duration-500 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-3xl"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleOpenEnvelope();
              }}
              aria-label="Click to open romantic letter envelope"
            >
              {/* Envelope Body with 3D drop shadow */}
              <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#38081f] via-[#4d0c2b] to-[#250514] shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md">
                {/* Envelope Flap Triangle (Closed state) */}
                <div
                  className="absolute top-0 left-0 right-0 h-36 sm:h-40 bg-gradient-to-b from-[#591032] to-[#3f0822] shadow-lg border-b border-amber-400/30 transition-transform duration-500"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  }}
                />

                {/* Wax Seal in center */}
                <div className="absolute top-28 sm:top-36 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-tr from-rose-700 via-rose-600 to-amber-600 shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-transform duration-300 group-hover:scale-110">
                  <div className="flex flex-col items-center">
                    <Heart className="h-5 w-5 sm:h-6 sm:w-6 fill-white text-white animate-pulse" />
                    <span className="text-[9px] sm:text-[10px] font-serif font-bold tracking-widest text-amber-200 mt-0.5">
                      OPEN
                    </span>
                  </div>
                </div>

                {/* Envelope Front bottom text */}
                <div className="absolute bottom-5 sm:bottom-6 left-0 right-0 text-center space-y-1 px-4">
                  <p className="font-serif text-sm sm:text-lg font-semibold text-amber-200 tracking-wide">
                    To My Beloved Subhana
                  </p>
                  <p className="text-[11px] sm:text-xs text-rose-300/70 font-sans">
                    Tap the golden wax seal to read
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* OPENED LETTER PARCHMENT WITH TYPEWRITER EFFECT */
            <div className="relative mx-auto w-full rounded-3xl border-2 border-amber-400/60 bg-[#fffdfa] p-6 sm:p-12 text-left text-neutral-900 shadow-[0_25px_70px_rgba(0,0,0,0.85)] animate-fade-in transition-all duration-700">
              {/* Top Controls: Skip Typing & Close Button */}
              <div className="absolute top-4 right-4 sm:top-5 sm:right-5 flex items-center gap-2">
                {!isTypingComplete && (
                  <button
                    onClick={handleSkipTyping}
                    className="flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-serif text-rose-800 hover:bg-rose-100 transition-colors"
                    title="Skip typing animation"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Read Entire Letter</span>
                  </button>
                )}

                <button
                  onClick={handleCloseEnvelope}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-rose-100/80 text-rose-900 transition-colors hover:bg-rose-200 focus-visible:ring-2 focus-visible:ring-rose-500"
                  aria-label="Fold and close letter"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>

              {/* Decorative vintage ribbon accent */}
              <div className="mb-5 sm:mb-6 flex items-center justify-between border-b border-rose-200/80 pb-3 sm:pb-4 pr-16 sm:pr-0">
                <div className="flex items-center gap-2 text-rose-700">
                  <Feather className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-serif text-[11px] sm:text-xs uppercase tracking-widest font-semibold text-rose-800">
                    Handwritten Love Letter
                  </span>
                </div>
                <span className="font-serif text-[11px] sm:text-xs text-rose-600/80 italic">
                  {letter.date}
                </span>
              </div>

              {/* Salutation */}
              <h3 className="font-handwriting text-2xl sm:text-4xl text-rose-900 font-bold mb-4 sm:mb-6">
                {letter.salutation}
              </h3>

              {/* Letter Paragraphs with live typing animation */}
              <div className="space-y-4 sm:space-y-5 font-handwriting text-lg sm:text-2xl text-neutral-800 leading-relaxed min-h-[220px]">
                {displayedParagraphs.map((paragraphText, idx) => (
                  <p key={idx} className="transition-opacity duration-300">
                    {paragraphText}
                    {idx === currentParagraphIndex && !isTypingComplete && (
                      <span className="inline-block w-1.5 h-5 ml-1 bg-rose-600 animate-pulse align-middle" />
                    )}
                  </p>
                ))}
              </div>

              {/* Signoff & Signature (visible once typing completes or starts finishing) */}
              {(isTypingComplete || currentParagraphIndex >= fullParagraphs.length - 1) && (
                <div className="mt-8 sm:mt-10 border-t border-rose-200/80 pt-4 sm:pt-6 text-right animate-fade-in">
                  <p className="font-handwriting text-xl sm:text-2xl text-rose-900 italic">
                    {letter.closing}
                  </p>
                  <p className="font-handwriting text-3xl sm:text-4xl font-bold text-rose-800 mt-1 sm:mt-2">
                    {letter.signature}
                  </p>
                </div>
              )}

              {/* Re-fold helper button */}
              <div className="mt-6 sm:mt-8 text-center pt-2">
                <button
                  onClick={handleCloseEnvelope}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-4 sm:px-5 py-2 text-xs font-serif font-medium text-rose-800 transition-all hover:bg-rose-100 hover:shadow focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Fold Letter Back Into Envelope</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
