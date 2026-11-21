"use client";

import React, { useState } from "react";
import { Sparkles, Star, Lock, Wine, X, Check, Compass } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG, HiddenMessage } from "@/config/content";
import { romanticAudio } from "@/lib/audio";

export default function HiddenMessages() {
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activeMessage, setActiveMessage] = useState<HiddenMessage | null>(null);

  const messages = SITE_CONFIG.hiddenMessages;
  const romanNumerals = ["I", "II", "III", "IV"];

  const handleOpenMessage = (item: HiddenMessage) => {
    setActiveMessage(item);

    // Play sparkling whisper chime
    if (romanticAudio) {
      romanticAudio.playWhisperChime();
    }

    if (!discoveredIds.includes(item.id)) {
      setDiscoveredIds((prev) => [...prev, item.id]);
      // Gentle celebratory stardust burst
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.65 },
        colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426"],
      });
    }
  };

  const renderRelicIcon = (icon: HiddenMessage["icon"]) => {
    switch (icon) {
      case "rose":
        return (
          <svg className="h-7 w-7 text-[#D5A1A9]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 21a9 9 0 0 0 9-9c0-4.97-4.03-9-9-9s-9 4.03-9 9a9 9 0 0 0 9 9z" stroke="#C6A56A" strokeWidth="1" />
            <path d="M12 7c-2 0-3.5 1.5-3.5 3.5 0 2 2 3.5 3.5 4.5 1.5-1 3.5-2.5 3.5-4.5C15.5 8.5 14 7 12 7z" fill="#461426" stroke="#C6A56A" />
            <circle cx="12" cy="10" r="1.5" fill="#C6A56A" />
          </svg>
        );
      case "star":
        return <Star className="h-7 w-7 text-[#C6A56A] fill-[#C6A56A]/20" strokeWidth={1.5} />;
      case "bottle":
        return <Wine className="h-7 w-7 text-[#D5A1A9]" strokeWidth={1.5} />;
      case "lock":
        return <Lock className="h-7 w-7 text-[#C6A56A]" strokeWidth={1.5} />;
      default:
        return <Compass className="h-7 w-7 text-[#C6A56A]" strokeWidth={1.5} />;
    }
  };

  return (
    <section
      id="secrets"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Subtle Ambient Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(70,20,38,0.3)_0%,_transparent_65%)]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-5xl bg-[radial-gradient(ellipse_at_bottom,_rgba(198,165,106,0.06)_0%,_transparent_70%)]" />

      <div className="relative z-10 mx-auto max-w-5xl space-y-12 sm:space-y-16 text-center">
        {/* Curatorial Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>RELIQUARY</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>CHAPTER V</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>SECRET DISCOVERIES</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            Private Relics &amp; Hidden Whispers
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            &ldquo;Four intimate tokens preserved in this digital atelier. Touch each heirloom to unveil a private thought written only for you.&rdquo;
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />

          {/* Discovery Progress Indicator */}
          <div className="pt-2 inline-flex items-center gap-2 border border-[#C6A56A]/30 bg-[#15060E] px-4 py-1.5 text-xs text-[#C6A56A] font-sans tracking-wider">
            <Sparkles className="h-3 w-3 text-[#C6A56A]" />
            <span className="uppercase text-[10px]">
              {discoveredIds.length} OF {messages.length} RELICS UNVEILED
            </span>
          </div>
        </div>

        {/* 4 Bespoke Relics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          {messages.map((item, idx) => {
            const isDiscovered = discoveredIds.includes(item.id);
            const roman = romanNumerals[idx] || `${idx + 1}`;

            return (
              <div
                key={item.id}
                onClick={() => handleOpenMessage(item)}
                className={`group relative flex flex-col items-center justify-between border p-6 sm:p-7 text-center cursor-pointer transition-all duration-500 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A] ${
                  isDiscovered
                    ? "border-[#C6A56A]/60 bg-[#210912]/90 shadow-[0_15px_45px_rgba(198,165,106,0.15)]"
                    : "border-[#C6A56A]/20 bg-[#15060E]/90 hover:border-[#C6A56A]/50 hover:shadow-[0_15px_40px_rgba(0,0,0,0.7)]"
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleOpenMessage(item);
                }}
                aria-label={`Unveil relic ${roman}: ${item.triggerName}`}
              >
                {/* Relic Inscription Header */}
                <div className="w-full flex items-center justify-between border-b border-[#C6A56A]/15 pb-2 mb-6 text-[9px] sm:text-[10px] tracking-[0.25em] text-[#C6A56A] uppercase font-sans">
                  <span>RELIC {roman}</span>
                  {isDiscovered ? (
                    <span className="text-[#D5A1A9] flex items-center gap-1">
                      <Check className="h-3 w-3 text-[#C6A56A]" /> UNVEILED
                    </span>
                  ) : (
                    <span className="text-[#D5A1A9]/50">LOCKED</span>
                  )}
                </div>

                {/* Engraved Medallion Orb */}
                <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#C6A56A]/40 bg-[#10090C] shadow-inner transition-transform duration-500 group-hover:scale-110">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#461426]/30 to-[#C6A56A]/10 blur-sm" />
                  <div className="relative z-10">{renderRelicIcon(item.icon)}</div>
                </div>

                {/* Relic Title & Teaser */}
                <div className="space-y-2 mb-6">
                  <h3 className="font-serif text-lg sm:text-xl text-[#F4EDE1] group-hover:text-[#C6A56A] transition-colors">
                    {item.triggerName}
                  </h3>
                  <p className="text-xs text-[#D5A1A9]/75 font-serif italic line-clamp-2">
                    {item.triggerHint}
                  </p>
                </div>

                {/* Inscribed Action Pill */}
                <span
                  className={`mt-auto border px-3.5 py-1 text-[10px] font-sans tracking-widest uppercase transition-colors ${
                    isDiscovered
                      ? "border-[#C6A56A]/40 bg-[#10090C] text-[#C6A56A]"
                      : "border-[#C6A56A]/20 bg-[#10090C]/60 text-[#D5A1A9]/70 group-hover:border-[#C6A56A]/60 group-hover:text-[#F4EDE1]"
                  }`}
                >
                  {isDiscovered ? "RE-READ WHISPER" : "TOUCH TO UNVEIL"}
                </span>
              </div>
            );
          })}
        </div>

        {/* All Relics Completed Epilogue */}
        {discoveredIds.length === messages.length && (
          <div className="mx-auto max-w-xl border border-[#C6A56A]/50 bg-[#210912]/95 p-6 text-center shadow-2xl animate-fade-in space-y-2">
            <p className="font-serif text-base sm:text-lg text-[#F4EDE1] font-normal leading-relaxed">
              &ldquo;Every secret whisper has now been unveiled, Subhana. Yet the greatest truth is not a hidden secret: my heart is unconditionally and eternally yours.&rdquo;
            </p>
            <p className="font-handwriting text-xl text-[#C6A56A] pt-1">
              With all my devotion, Tanvir
            </p>
          </div>
        )}
      </div>

      {/* PRIVATE RELIC REVEAL SALON MODAL */}
      {activeMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070205]/95 p-4 backdrop-blur-2xl animate-fade-in"
          onClick={() => setActiveMessage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeMessage.title}
        >
          {/* Overhead Ambient Light */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#C6A56A]/10 blur-[100px]" />

          <div
            className="relative max-w-lg w-full border border-[#C6A56A]/50 bg-[#15060E] p-7 sm:p-10 text-center text-[#F4EDE1] shadow-[0_30px_90px_rgba(0,0,0,0.95)] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveMessage(null)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center border border-[#C6A56A]/30 text-[#F4EDE1] transition-colors hover:border-[#C6A56A] hover:bg-[#210912]"
              aria-label="Close whisper"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Medallion Icon */}
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A56A]/50 bg-[#10090C] shadow-lg">
              {renderRelicIcon(activeMessage.icon)}
            </div>

            {/* Title & Subtitle */}
            <h3 className="font-serif text-2xl sm:text-3xl text-[#F4EDE1] font-normal mb-1">
              {activeMessage.title}
            </h3>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C6A56A] font-sans mb-6">
              {activeMessage.subtitle}
            </p>

            {/* Inscribed Message Box */}
            <div className="border border-[#C6A56A]/25 bg-[#10090C]/80 p-5 sm:p-7 text-sm sm:text-base font-serif italic text-[#F4EDE1]/90 leading-relaxed text-left">
              &ldquo;{activeMessage.message}&rdquo;
            </div>

            {/* Curatorial Seal Footer */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-serif text-[#D5A1A9]/80">
              <Sparkles className="h-3 w-3 text-[#C6A56A]" />
              <span>Whispered in reverence by Tanvir</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}