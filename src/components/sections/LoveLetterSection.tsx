"use client";

import React, { useState } from "react";
import { Mail, Heart, Sparkles, Feather, X } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";

export default function LoveLetterSection() {
  const [isOpen, setIsOpen] = useState(false);
  const letter = SITE_CONFIG.loveLetter;

  const handleOpenEnvelope = () => {
    if (!isOpen) {
      setIsOpen(true);
      // Small sprinkle of stardust confetti
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#fef08a", "#fb7185", "#d4af37"],
      });
    }
  };

  const handleCloseEnvelope = () => {
    setIsOpen(false);
  };

  return (
    <section
      id="letter"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#16020c] via-[#240513] to-[#18020d] px-4 py-24 text-white"
    >
      {/* Background glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/15 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl text-center space-y-10">
        {/* Section Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/60 px-5 py-2 backdrop-blur-md shadow-lg">
            <Feather className="h-4 w-4 text-amber-300" />
            <span className="text-xs uppercase tracking-widest font-serif text-rose-200">
              Straight From The Heart
            </span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
          </div>

          <h2 className="font-serif text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 sm:text-5xl">
            A Letter From Tanvir 💌
          </h2>

          <p className="mx-auto max-w-xl text-sm font-sans text-rose-200/80 sm:text-base">
            {isOpen ? "A private message penned just for your eyes." : letter.envelopeSubtitle}
          </p>
        </div>

        {/* ENVELOPE / LETTER CONTAINER */}
        <div className="relative mx-auto max-w-2xl pt-4">
          {!isOpen ? (
            /* CLOSED 3D ENVELOPE */
            <div
              onClick={handleOpenEnvelope}
              className="group relative mx-auto w-full max-w-lg cursor-pointer transition-all duration-500 hover:scale-105"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleOpenEnvelope();
              }}
              aria-label="Click to open romantic letter envelope"
            >
              {/* Envelope Body */}
              <div className="relative h-72 sm:h-80 w-full overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#38081f] via-[#4d0c2b] to-[#250514] shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md">
                {/* Envelope Flap Triangle (Closed state) */}
                <div
                  className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#591032] to-[#3f0822] shadow-lg border-b border-amber-400/30"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  }}
                />

                {/* Wax Seal in center */}
                <div className="absolute top-32 sm:top-36 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-tr from-rose-700 via-rose-600 to-amber-600 shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-transform duration-300 group-hover:scale-110">
                  <div className="flex flex-col items-center">
                    <Heart className="h-6 w-6 fill-white text-white animate-pulse" />
                    <span className="text-[10px] font-serif font-bold tracking-widest text-amber-200 mt-0.5">
                      OPEN
                    </span>
                  </div>
                </div>

                {/* Envelope Front bottom text */}
                <div className="absolute bottom-6 left-0 right-0 text-center space-y-1">
                  <p className="font-serif text-base sm:text-lg font-semibold text-amber-200 tracking-wide">
                    To My Beloved Subhana
                  </p>
                  <p className="text-xs text-rose-300/70 font-sans">
                    Tap the golden wax seal to read
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* OPENED LETTER PARCHMENT */
            <div className="relative mx-auto w-full rounded-3xl border-2 border-amber-400/60 bg-[#fffdfa] p-8 sm:p-12 text-left text-neutral-900 shadow-[0_25px_70px_rgba(0,0,0,0.85)] animate-fade-in transition-all duration-700">
              {/* Close / Fold button */}
              <button
                onClick={handleCloseEnvelope}
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-rose-100/80 text-rose-900 transition-colors hover:bg-rose-200"
                aria-label="Fold and close letter"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Decorative vintage ribbon accent */}
              <div className="mb-6 flex items-center justify-between border-b border-rose-200/80 pb-4">
                <div className="flex items-center gap-2 text-rose-700">
                  <Feather className="h-5 w-5" />
                  <span className="font-serif text-xs uppercase tracking-widest font-semibold text-rose-800">
                    Handwritten Love Letter
                  </span>
                </div>
                <span className="font-serif text-xs text-rose-600/80 italic">
                  {letter.date}
                </span>
              </div>

              {/* Salutation */}
              <h3 className="font-handwriting text-3xl sm:text-4xl text-rose-900 font-bold mb-6">
                {letter.salutation}
              </h3>

              {/* Letter Paragraphs */}
              <div className="space-y-5 font-handwriting text-xl sm:text-2xl text-neutral-800 leading-relaxed">
                {letter.paragraphs.map((p, idx) => (
                  <p key={idx} className="transition-opacity duration-700">
                    {p}
                  </p>
                ))}
              </div>

              {/* Signoff & Signature */}
              <div className="mt-10 border-t border-rose-200/80 pt-6 text-right">
                <p className="font-handwriting text-2xl text-rose-900 italic">
                  {letter.closing}
                </p>
                <p className="font-handwriting text-4xl font-bold text-rose-800 mt-2">
                  {letter.signature}
                </p>
              </div>

              {/* Re-fold helper button */}
              <div className="mt-8 text-center pt-2">
                <button
                  onClick={handleCloseEnvelope}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-5 py-2 text-xs font-serif font-medium text-rose-800 transition-all hover:bg-rose-100 hover:shadow"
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
