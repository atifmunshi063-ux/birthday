"use client";

import React, { useState } from "react";
import { Sparkles, Heart, Star, Lock, Wine, X, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG, HiddenMessage } from "@/config/content";

export default function HiddenMessages() {
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activeMessage, setActiveMessage] = useState<HiddenMessage | null>(null);

  const messages = SITE_CONFIG.hiddenMessages;

  const handleOpenMessage = (item: HiddenMessage) => {
    setActiveMessage(item);
    if (!discoveredIds.includes(item.id)) {
      setDiscoveredIds((prev) => [...prev, item.id]);
      // Small celebratory burst
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
        colors: ["#fb7185", "#d4af37", "#fef08a"],
      });
    }
  };

  const renderTriggerIcon = (icon: HiddenMessage["icon"]) => {
    switch (icon) {
      case "rose":
        return <span className="text-3xl filter drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]">🌹</span>;
      case "star":
        return <Star className="h-8 w-8 text-amber-300 fill-amber-300 animate-spin filter drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]" />;
      case "bottle":
        return <Wine className="h-8 w-8 text-rose-300 filter drop-shadow-[0_0_10px_rgba(251,113,133,0.8)]" />;
      case "lock":
        return <Lock className="h-8 w-8 text-amber-400 fill-amber-400 filter drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]" />;
      default:
        return <Heart className="h-8 w-8 text-rose-500 fill-rose-500" />;
    }
  };

  return (
    <section
      id="secrets"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#18020d] via-[#240615] to-[#1a020d] px-4 py-24 text-white"
    >
      <div className="relative z-10 mx-auto max-w-5xl space-y-12 text-center">
        {/* Section Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-rose-950/60 px-5 py-2 backdrop-blur-md shadow-lg">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span className="text-xs uppercase tracking-widest font-serif text-amber-200">
              Secret Whispers
            </span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
          </div>

          <h2 className="font-serif text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 sm:text-5xl">
            Hidden Love Messages 🌸✨
          </h2>

          <p className="mx-auto max-w-xl text-sm font-sans text-rose-200/80 sm:text-base">
            I have hidden little tokens of affection across this world. Tap each one to discover a secret message written only for you.
          </p>

          {/* Discovery progress indicator */}
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-black/40 px-4 py-1.5 text-xs text-rose-200">
            <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
            <span>
              {discoveredIds.length} of {messages.length} Secrets Unlocked
            </span>
          </div>
        </div>

        {/* 4 Interactive Treasures Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          {messages.map((item) => {
            const isDiscovered = discoveredIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => handleOpenMessage(item)}
                className={`group relative flex flex-col items-center justify-between rounded-3xl border p-6 text-center cursor-pointer transition-all duration-500 hover:-translate-y-2 ${
                  isDiscovered
                    ? "border-amber-400/60 bg-gradient-to-b from-[#3d0a24]/90 to-[#220413]/90 shadow-[0_10px_35px_rgba(212,175,55,0.25)]"
                    : "border-rose-900/50 bg-[#280718]/70 hover:border-rose-400/60 hover:shadow-[0_10px_30px_rgba(244,63,94,0.3)]"
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleOpenMessage(item);
                }}
                aria-label={`Unlock ${item.triggerName}`}
              >
                {/* Glowing Icon Orb */}
                <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-amber-400/30 bg-black/40 shadow-inner group-hover:scale-110 transition-transform">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-rose-500/20 to-amber-500/20 blur-md group-hover:opacity-100 opacity-60 transition-opacity" />
                  <div className="relative z-10">{renderTriggerIcon(item.icon)}</div>
                </div>

                <div className="space-y-1.5 mb-4">
                  <h3 className="font-serif text-lg font-bold text-rose-100 group-hover:text-amber-200 transition-colors">
                    {item.triggerName}
                  </h3>
                  <p className="text-xs text-rose-300/70 font-sans line-clamp-2">
                    {item.triggerHint}
                  </p>
                </div>

                <span
                  className={`mt-auto rounded-full px-3 py-1 text-[11px] font-serif transition-colors ${
                    isDiscovered
                      ? "bg-amber-400/20 text-amber-200 border border-amber-400/40"
                      : "bg-rose-950/60 text-rose-300 border border-rose-800/40 group-hover:border-rose-400"
                  }`}
                >
                  {isDiscovered ? "Read Again ✨" : "Tap to Reveal ❤️"}
                </span>
              </div>
            );
          })}
        </div>

        {/* All discovered celebration note */}
        {discoveredIds.length === messages.length && (
          <div className="mx-auto max-w-lg rounded-2xl border border-amber-400/60 bg-gradient-to-r from-rose-950 via-pink-950 to-amber-950 p-4 text-xs font-serif text-amber-200 shadow-xl animate-fade-in">
            🎉 You have found every secret whisper, Subhana! But the greatest secret of all is that my love for you grows with every breath.
          </div>
        )}
      </div>

      {/* SECRET MESSAGE REVEAL MODAL */}
      {activeMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl animate-fade-in"
          onClick={() => setActiveMessage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeMessage.title}
        >
          <div
            className="relative max-w-lg w-full rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#35081f] to-[#1c030f] p-8 text-center text-white shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setActiveMessage(null)}
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-rose-300 hover:text-white transition-colors"
              aria-label="Close message"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Icon Banner */}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/40 bg-gradient-to-tr from-rose-600/40 to-amber-500/40 shadow-lg">
              {renderTriggerIcon(activeMessage.icon)}
            </div>

            <h3 className="font-serif text-2xl font-bold text-amber-200 mb-1">
              {activeMessage.title}
            </h3>
            <p className="text-xs uppercase tracking-wider text-rose-300/70 font-sans mb-6">
              {activeMessage.subtitle}
            </p>

            <div className="rounded-2xl border border-rose-500/30 bg-black/30 p-6 text-sm sm:text-base font-serif italic text-rose-100 leading-relaxed shadow-inner">
              &ldquo;{activeMessage.message}&rdquo;
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-serif text-amber-300/80">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Whispered with love by Tanvir</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
