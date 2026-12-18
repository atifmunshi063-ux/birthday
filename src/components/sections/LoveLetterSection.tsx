"use client";

import React, { useState, useEffect } from "react";
import { Feather, X, Eye, Sparkles, FolderArchive, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";

export default function LoveLetterSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDelivering, setIsDelivering] = useState(false);
  const [displayedParagraphs, setDisplayedParagraphs] = useState<string[]>([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  const letter = SITE_CONFIG.loveLetter;
  const fullParagraphs = letter.paragraphs;

  const handleOpenEnvelope = () => {
    if (!isOpen && !isDelivering) {
      setIsDelivering(true);

      // Play soft wax seal break sound effect
      if (romanticAudio) {
        romanticAudio.playWaxSealSound();
      }

      // Stardust confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426"],
      });

      // Automatically transition to the actual letter after delivery clip
      setTimeout(() => {
        handleProceedToLetter();
      }, 5000);
    }
  };

  const handleProceedToLetter = () => {
    setIsDelivering(false);
    setIsOpen(true);
    setDisplayedParagraphs([]);
    setCurrentParagraphIndex(0);
    setCurrentCharIndex(0);
    setIsTypingComplete(false);

    // Play soft realistic paper unfolding sound
    if (romanticAudio) {
      romanticAudio.playPaperRustle();
    }
  };

  const handleCloseEnvelope = () => {
    setIsOpen(false);
    setIsDelivering(false);
    setIsTypingComplete(false);
    setDisplayedParagraphs([]);

    if (romanticAudio) {
      romanticAudio.playPaperRustle();
    }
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
      }, 16);

      return () => clearTimeout(timeout);
    } else {
      // Completed current paragraph, move to next
      const pause = setTimeout(() => {
        setCurrentParagraphIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, 160);

      return () => clearTimeout(pause);
    }
  }, [isOpen, isTypingComplete, currentParagraphIndex, currentCharIndex, fullParagraphs]);

  return (
    <section
      id="letter"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Background Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(70,20,38,0.3)_0%,_transparent_65%)]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-4xl bg-[radial-gradient(ellipse_at_bottom,_rgba(198,165,106,0.06)_0%,_transparent_70%)]" />

      <div className="relative z-10 mx-auto max-w-4xl text-center space-y-12 sm:space-y-16">
        {/* Curatorial Header */}
        <div className="space-y-4">
          <div className="inline-flex flex-wrap justify-center items-center gap-x-3 gap-y-1 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.25em] sm:tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>CORRESPONDENCE</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>CHAPTER 06</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>FROM TANVIR&apos;S HEART</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            A Letter From Tanvir
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            {isOpen
              ? "“Penned in private reverence, sealed in quiet loyalty.”"
              : isDelivering
              ? "“Delivering a hand-carried surprise directly into your hands...”"
              : `“${letter.envelopeSubtitle}”`}
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />
        </div>

        {/* INTERACTIVE ENVELOPE / DELIVERY VIDEO / COTTON RAG MANUSCRIPT */}
        <div className="relative mx-auto max-w-2xl pt-2 sm:pt-4">
          {/* STATE 1: CLOSED VELVET FOLIO */}
          {!isOpen && !isDelivering && (
            <div
              onClick={handleOpenEnvelope}
              className="group relative mx-auto w-full max-w-lg cursor-pointer transition-all duration-500 hover:scale-[1.02] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleOpenEnvelope();
              }}
              aria-label="Click to break wax seal and open Tanvir's letter"
            >
              {/* Folio Outer Body */}
              <div className="relative h-72 sm:h-88 w-full overflow-hidden border border-[#C6A56A]/40 bg-gradient-to-b from-[#210912] via-[#461426] to-[#15060E] shadow-[0_25px_60px_rgba(0,0,0,0.85)]">
                {/* Triangular Folio Flap */}
                <div
                  className="absolute top-0 left-0 right-0 h-40 sm:h-48 bg-gradient-to-b from-[#461426] to-[#210912] shadow-2xl border-b border-[#C6A56A]/30 transition-transform duration-500"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  }}
                />

                {/* Fine Gold Filigree Corner Accents */}
                <div className="absolute top-3 left-3 h-5 w-5 border-t border-l border-[#C6A56A]/60" />
                <div className="absolute top-3 right-3 h-5 w-5 border-t border-r border-[#C6A56A]/60" />
                <div className="absolute bottom-3 left-3 h-5 w-5 border-b border-l border-[#C6A56A]/60" />
                <div className="absolute bottom-3 right-3 h-5 w-5 border-b border-r border-[#C6A56A]/60" />

                {/* Antique Wax Seal Monogram in Center */}
                <div className="absolute top-32 sm:top-40 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-[#C6A56A] bg-gradient-to-br from-[#72152b] via-[#461426] to-[#210912] shadow-[0_0_35px_rgba(198,165,106,0.35)] transition-transform duration-500 group-hover:scale-110">
                  <div className="flex flex-col items-center justify-center text-center">
                    <span className="font-serif text-base sm:text-lg font-bold tracking-widest text-[#F4EDE1]">
                      T &amp; S
                    </span>
                    <span className="text-[8px] sm:text-[9px] font-sans tracking-[0.25em] text-[#C6A56A] uppercase mt-0.5">
                      BREAK SEAL
                    </span>
                  </div>
                </div>

                {/* Folio Bottom Inscription */}
                <div className="absolute bottom-6 sm:bottom-7 left-0 right-0 text-center space-y-1 px-4">
                  <p className="font-serif text-base sm:text-xl text-[#F4EDE1] tracking-wide font-normal">
                    To My Beloved Subhana
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-[#C6A56A]/80 font-sans tracking-widest uppercase">
                    Touch the seal to deliver the private letter
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STATE 2: LETTER DELIVERY VIDEO (06-love-letter-delivery.mp4) */}
          {isDelivering && (
            <div className="relative mx-auto w-full max-w-lg space-y-4 animate-fade-in border border-[#C6A56A]/40 bg-[#15060E] p-4 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-2 text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                <span>DELIVERY IN PROGRESS · 06</span>
                <span>HAND-CARRIED TO SUBHANA</span>
              </div>

              <div className="relative overflow-hidden rounded-lg">
                <CinematicVideo
                  src="/videos/06-love-letter-delivery.mp4"
                  poster="/videos/06-love-letter-delivery.jpg"
                  aspectRatio="16/9"
                  caption="Person Hands Envelope To Another · 3D Stop-Motion"
                  borderTreatment="none"
                  rounded="lg"
                  loop={false}
                  autoPlay={true}
                  muted={true}
                  onEnded={handleProceedToLetter}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <p className="text-xs font-serif italic text-[#D5A1A9]">
                  Delivering Tanvir&apos;s handwritten letter...
                </p>
                <button
                  onClick={handleProceedToLetter}
                  className="inline-flex items-center gap-1.5 border border-[#C6A56A] bg-[#210912] px-4 py-1.5 text-xs font-serif uppercase tracking-wider text-[#F4EDE1] hover:bg-[#461426] transition-colors"
                >
                  <span>Open Letter Now</span>
                  <ArrowRight className="h-3 w-3 text-[#C6A56A]" />
                </button>
              </div>
            </div>
          )}

          {/* STATE 3: OPENED COTTON RAG MANUSCRIPT */}
          {isOpen && (
            <div
              className="relative mx-auto w-full border border-[#C6A56A]/50 bg-[#F4EDE1] p-5 sm:p-14 text-left text-[#210912] shadow-[0_30px_90px_rgba(0,0,0,0.9)] animate-fade-in transition-all duration-700"
              style={{
                backgroundImage: "radial-gradient(#C6A56A 0.5px, transparent 0.5px)",
                backgroundSize: "24px 24px",
              }}
            >
              {/* Inner Deckle Edge Inset Hairline */}
              <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#C6A56A]/30" />

              {/* Top Controls: Skip Typing & Close Button */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#210912]/15 pb-4 mb-6 sm:mb-8">
                <div className="flex items-center gap-2 text-[#461426]">
                  <Feather className="h-4 w-4 text-[#C6A56A]" />
                  <span className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#461426] font-semibold">
                    MANUSCRIPT · {letter.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!isTypingComplete && (
                    <button
                      onClick={handleSkipTyping}
                      className="flex items-center gap-1 border border-[#210912]/20 bg-[#F4EDE1] px-2.5 py-1 text-[11px] font-serif text-[#210912] hover:bg-[#EDE2D0] transition-colors"
                      title="Skip typing animation"
                    >
                      <Eye className="h-3 w-3 text-[#461426]" />
                      <span>Read Entire Letter</span>
                    </button>
                  )}

                  <button
                    onClick={handleCloseEnvelope}
                    className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center border border-[#210912]/20 text-[#210912] transition-colors hover:bg-[#210912] hover:text-[#F4EDE1]"
                    aria-label="Fold and close letter"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Salutation */}
              <h3 className="relative z-10 font-serif text-2xl sm:text-4xl text-[#210912] font-normal mb-6 sm:mb-8">
                {letter.salutation}
              </h3>

              {/* Letter Paragraphs in Deep Wine Ink */}
              <div className="relative z-10 space-y-5 sm:space-y-6 font-serif text-base sm:text-lg text-[#210912]/90 leading-relaxed min-h-[220px]">
                {displayedParagraphs.map((paragraphText, idx) => (
                  <p key={idx} className="transition-opacity duration-300">
                    {paragraphText}
                    {idx === currentParagraphIndex && !isTypingComplete && (
                      <span className="inline-block w-1.5 h-4 ml-1 bg-[#461426] animate-pulse align-middle" />
                    )}
                  </p>
                ))}
              </div>

              {/* Signoff & Signature */}
              {(isTypingComplete || currentParagraphIndex >= fullParagraphs.length - 1) && (
                <div className="relative z-10 mt-10 sm:mt-12 border-t border-[#210912]/15 pt-6 text-right animate-fade-in">
                  <p className="font-serif text-sm sm:text-base text-[#461426] italic">
                    {letter.closing}
                  </p>
                  <p className="font-handwriting text-3xl sm:text-5xl text-[#210912] font-bold mt-2">
                    {letter.signature}
                  </p>
                  <div className="mt-2 text-[9px] tracking-[0.25em] text-[#C6A56A] uppercase font-sans">
                    ETERNALLY YOURS · 19 DECEMBER 2026
                  </div>
                </div>
              )}

              {/* Re-fold Button */}
              <div className="relative z-10 mt-8 sm:mt-10 text-center pt-2">
                <button
                  onClick={handleCloseEnvelope}
                  className="inline-flex min-h-[38px] items-center gap-2 border border-[#210912]/30 bg-[#FAF6F0] px-5 py-2 text-xs font-serif text-[#210912] transition-all hover:bg-[#210912] hover:text-[#F4EDE1]"
                >
                  <FolderArchive className="h-3.5 w-3.5 text-[#C6A56A]" />
                  <span>Fold Manuscript Back Into Velvet Folio</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}