"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Sparkles, Gift, Film, PartyPopper, Heart, Eye, X, Check, Lock, Star, Wine, Compass, Maximize2 } from "lucide-react";
import confetti from "canvas-confetti";
import { SITE_CONFIG, HiddenMessage } from "@/config/content";
import { romanticAudio } from "@/lib/audio";
import CinematicVideo from "@/components/ui/CinematicVideo";
import CupidTreeModule from "@/components/modules/CupidTreeModule";
import FestiveCelebrationModule from "@/components/modules/FestiveCelebrationModule";

type SurpriseId = "cupid" | "penguin-keepsake" | "festive" | "reliquary";

export default function LittleSurprisesSection() {
  const [activeSurprise, setActiveSurprise] = useState<SurpriseId | null>(null);
  const [openedSurprises, setOpenedSurprises] = useState<string[]>([]);
  const [activeRelic, setActiveRelic] = useState<HiddenMessage | null>(null);

  const handleSelectSurprise = (id: SurpriseId) => {
    setActiveSurprise(id);
    if (!openedSurprises.includes(id)) {
      setOpenedSurprises((prev) => [...prev, id]);
    }

    if (romanticAudio) {
      romanticAudio.playBoxOpenSound();
    }

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426"],
    });
  };

  const handleOpenRelic = (item: HiddenMessage) => {
    setActiveRelic(item);
    if (romanticAudio) {
      romanticAudio.playWhisperChime();
    }
    confetti({
      particleCount: 35,
      spread: 50,
      origin: { y: 0.65 },
      colors: ["#C6A56A", "#D5A1A9", "#ffffff"],
    });
  };

  const surpriseOptions = [
    {
      id: "cupid" as SurpriseId,
      number: "I",
      tag: "INTERACTIVE FILM",
      title: "Cupid's Bow & Blossom Tree",
      preview: "Draw Cupid's wooden recurve bow, shoot the golden heart arrow, and bloom the eternal blossom tree.",
      icon: Film,
      badge: "Cinematic Canvas",
    },
    {
      id: "penguin-keepsake" as SurpriseId,
      number: "II",
      tag: "STOP-MOTION KEEPSAKE",
      title: "The Penguin Couple's Gift Box",
      preview: "Watch Tanvir & Subhana penguin unwrap their golden gift box together in stop-motion.",
      icon: Gift,
      badge: "Google Flow 3D",
    },
    {
      id: "festive" as SurpriseId,
      number: "III",
      tag: "CELEBRATION MAILBOX",
      title: "Festive Love Mailbox",
      preview: "Pop the festive mailbox open to release soaring balloons, sweet letters, and cheerful melodies.",
      icon: PartyPopper,
      badge: "Interactive Mailbox",
    },
    {
      id: "reliquary" as SurpriseId,
      number: "IV",
      tag: "SACRED WHISPERS",
      title: "The Reliquary of 4 Heirloom Tokens",
      preview: "Unlock 4 private heirloom tokens (Rose, Star, Bottle, Lock) with private vows written for Subhana.",
      icon: Heart,
      badge: "Private Monograph",
    },
  ];

  return (
    <section
      id="surprises"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Background Radial Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(70,20,38,0.3)_0%,_transparent_65%)]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-5xl bg-[radial-gradient(ellipse_at_bottom,_rgba(198,165,106,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-12 sm:space-y-16">
        {/* Curatorial Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex flex-wrap justify-center items-center gap-x-3 gap-y-1 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.25em] sm:tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>CHAPTER 04</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>LITTLE SURPRISES</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>INTERACTIVE ATELIER</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            An Interactive Gift Selection For Subhana
          </h2>

          <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            &ldquo;Each gift option below holds a unique, handcrafted interactive world. Touch any surprise box to step inside its revelation.&rdquo;
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />

          {/* Progress Indicator */}
          <div className="pt-2 inline-flex items-center gap-2 border border-[#C6A56A]/30 bg-[#15060E] px-4 py-1.5 text-xs text-[#C6A56A] font-sans tracking-wider">
            <Sparkles className="h-3 w-3 text-[#C6A56A]" />
            <span className="uppercase text-[10px]">
              {openedSurprises.length} OF 4 SURPRISES DISCOVERED
            </span>
          </div>
        </div>

        {/* 4 Interactive Gift Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {surpriseOptions.map((opt) => {
            const isOpened = openedSurprises.includes(opt.id);
            const Icon = opt.icon;

            return (
              <div
                key={opt.id}
                onClick={() => handleSelectSurprise(opt.id)}
                className={`group relative flex flex-col justify-between border bg-[#15060E]/90 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-500 cursor-pointer rounded-sm hover:-translate-y-1 ${
                  isOpened
                    ? "border-[#C6A56A] shadow-[0_25px_60px_rgba(198,165,106,0.18)]"
                    : "border-[#C6A56A]/30 hover:border-[#C6A56A]/70"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#C6A56A]/20 pb-3">
                    <span className="flex items-center gap-2 text-[10px] tracking-[0.25em] text-[#C6A56A] uppercase font-sans">
                      <Icon className="h-3.5 w-3.5 text-[#C6A56A]" />
                      BOX {opt.number} · {opt.tag}
                    </span>
                    <span className="text-[10px] tracking-widest text-[#D5A1A9]/70 uppercase font-sans">
                      {opt.badge}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl text-[#F4EDE1] font-normal group-hover:text-[#E5C78A] transition-colors">
                    {opt.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#F4EDE1]/80 font-sans leading-relaxed font-light">
                    {opt.preview}
                  </p>
                </div>

                <div className="pt-6 flex items-center justify-between border-t border-[#C6A56A]/15 mt-6">
                  <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A] flex items-center gap-1.5">
                    {isOpened ? <Check className="h-3.5 w-3.5 text-[#C6A56A]" /> : <span>✦</span>}
                    <span>{isOpened ? "Explored & Unwrapped" : "Touch To Unwrap"}</span>
                  </span>
                  <div className="h-8 w-8 rounded-full border border-[#C6A56A]/40 flex items-center justify-center bg-[#210912] group-hover:border-[#C6A56A] group-hover:bg-[#461426] transition-colors">
                    <Sparkles className="h-3.5 w-3.5 text-[#C6A56A]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- SURPRISE MODALS / EXPANDED EXPERIENCES --- */}

      {/* Surprise I: Cupid's Arrow & Heart Blossom Tree */}
      {activeSurprise === "cupid" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-2 sm:p-6 backdrop-blur-2xl animate-fade-in"
        >
          <div className="relative w-full max-w-5xl h-[92dvh] max-h-[900px] border border-[#C6A56A]/50 bg-[#10090C] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#C6A56A]/30 bg-[#15060E] px-4 py-3 sm:px-6">
              <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                PAVILION I · CUPID&apos;S ARROW &amp; THE HEART TREE
              </span>
              <button
                onClick={() => setActiveSurprise(null)}
                className="flex items-center gap-1 text-xs text-[#D5A1A9] hover:text-white uppercase tracking-wider"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 w-full h-full overflow-hidden">
              <CupidTreeModule onClose={() => setActiveSurprise(null)} />
            </div>
          </div>
        </div>
      )}

      {/* Surprise II: Penguin Couple's Stop-Motion Keepsake Video 05 */}
      {activeSurprise === "penguin-keepsake" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-6 backdrop-blur-2xl animate-fade-in"
        >
          <div className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto border border-[#C6A56A]/60 bg-[#15060E] p-4 sm:p-10 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3">
              <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                SURPRISE II · PENGUIN STOP-MOTION KEEPSAKE
              </span>
              <button
                onClick={() => setActiveSurprise(null)}
                className="flex items-center gap-1 text-xs text-[#D5A1A9] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-hidden border border-[#C6A56A]/30 rounded-xl bg-black">
              <CinematicVideo
                src="/videos/05-gift-opening-couple-wide.mp4"
                poster="/videos/05-gift-opening-couple-wide.jpg"
                aspectRatio="16/9"
                caption="Penguins Opening Gift Box · Wide Shot"
                borderTreatment="none"
                rounded="lg"
                loop={true}
                autoPlay={true}
                muted={true}
              />
            </div>

            <div className="space-y-3 text-center">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#F4EDE1]">
                Two Little Penguins, One Lifelong Promise
              </h3>
              <p className="font-serif italic text-sm sm:text-base text-[#D5A1A9] leading-relaxed max-w-xl mx-auto">
                &ldquo;Every time you look at these two little penguins holding their gift box together, remember that no matter how big the world gets, you will always be my safest home.&rdquo;
              </p>
              <p className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#C6A56A] pt-2">
                FROM TANVIR TO SUBHANA · FOREVER DEVOTED
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Surprise III: Festive Celebration Mailbox */}
      {activeSurprise === "festive" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-2 sm:p-6 backdrop-blur-2xl animate-fade-in"
        >
          <div className="relative w-full max-w-5xl h-[92dvh] max-h-[900px] border border-[#C6A56A]/50 bg-[#10090C] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#C6A56A]/30 bg-[#15060E] px-4 py-3 sm:px-6">
              <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                PAVILION II · FESTIVE BIRTHDAY CELEBRATION MAILBOX
              </span>
              <button
                onClick={() => setActiveSurprise(null)}
                className="flex items-center gap-1 text-xs text-[#D5A1A9] hover:text-white uppercase tracking-wider"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 w-full h-full overflow-hidden">
              <FestiveCelebrationModule onClose={() => setActiveSurprise(null)} />
            </div>
          </div>
        </div>
      )}

      {/* Surprise IV: Reliquary of 4 Heirloom Tokens */}
      {activeSurprise === "reliquary" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-6 backdrop-blur-2xl animate-fade-in"
        >
          <div className="relative w-full max-w-4xl max-h-[90dvh] overflow-y-auto border border-[#C6A56A]/60 bg-[#15060E] p-4 sm:p-10 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3">
              <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                SURPRISE IV · THE RELIQUARY OF HEIRLOOM TOKENS
              </span>
              <button
                onClick={() => setActiveSurprise(null)}
                className="flex items-center gap-1 text-xs text-[#D5A1A9] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#F4EDE1]">
                Touch Each Token To Unveil A Sacred Secret
              </h3>
              <p className="font-serif italic text-xs sm:text-sm text-[#D5A1A9]/80">
                Four personal whispers written from Tanvir&apos;s heart, preserved in gold.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {SITE_CONFIG.hiddenMessages.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => handleOpenRelic(item)}
                  className="group p-5 border border-[#C6A56A]/30 bg-[#210912]/70 rounded-lg hover:border-[#C6A56A] hover:bg-[#2d0c19] transition-all cursor-pointer space-y-2 text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]">
                      TOKEN 0{idx + 1}
                    </span>
                    <Sparkles className="h-3.5 w-3.5 text-[#C6A56A] group-hover:rotate-45 transition-transform" />
                  </div>
                  <h4 className="font-serif text-lg text-[#F4EDE1] group-hover:text-[#E5C78A] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#D5A1A9]/80 font-sans">
                    {item.subtitle}
                  </p>
                  <p className="text-[11px] font-serif italic text-[#F4EDE1]/90 pt-1 border-t border-[#C6A56A]/15 line-clamp-2">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>
              ))}
            </div>

            {/* Individual Relic Modal View if active */}
            {activeRelic && (
              <div className="p-6 border border-[#C6A56A] bg-[#210912] rounded-xl shadow-2xl space-y-3 animate-fade-in border-l-4 border-l-[#C6A56A]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
                    {activeRelic.subtitle}
                  </span>
                  <button
                    onClick={() => setActiveRelic(null)}
                    className="text-xs text-[#D5A1A9] hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <h4 className="font-serif text-2xl text-[#F4EDE1]">
                  {activeRelic.title}
                </h4>
                <p className="font-serif italic text-base sm:text-lg text-[#F4EDE1] leading-relaxed">
                  &ldquo;{activeRelic.message}&rdquo;
                </p>
                <p className="text-[10px] font-sans tracking-widest text-[#C6A56A] uppercase pt-2">
                  WRITTEN ONLY FOR SUBHANA · TANVIR ❤️
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
