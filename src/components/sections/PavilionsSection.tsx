"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Sparkles, Heart, Play, Film, PartyPopper, Maximize2 } from "lucide-react";
import CupidTreeModule from "@/components/modules/CupidTreeModule";
import FestiveCelebrationModule from "@/components/modules/FestiveCelebrationModule";

export default function PavilionsSection() {
  const [activeModal, setActiveModal] = useState<"cupid" | "festive" | null>(null);

  return (
    <section
      id="pavilions"
      className="relative min-h-screen w-full bg-[#10090C] px-4 py-24 sm:py-32 text-[#F4EDE1] overflow-hidden"
    >
      {/* Background Ambient Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(70,20,38,0.3)_0%,_transparent_65%)]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-5xl bg-[radial-gradient(ellipse_at_bottom,_rgba(198,165,106,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-12 sm:space-y-16">
        {/* Curatorial Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-3 border-b border-[#C6A56A]/30 pb-2 text-[10px] sm:text-xs tracking-[0.35em] text-[#C6A56A] uppercase font-sans">
            <span>PAVILIONS</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>CHAPTER VII</span>
            <span className="text-[#C6A56A]/40">·</span>
            <span>INTERACTIVE GIFTS</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#F4EDE1]">
            Two Interactive Worlds for Subhana
          </h2>

          <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base font-serif italic text-[#D5A1A9]/80 leading-relaxed px-4">
            &ldquo;Two unique interactive experiences created especially for your birthday — step inside to shoot Cupid&apos;s arrow at the beating heart, or open the festive love mailbox with balloons and confetti.&rdquo;
          </p>

          <div className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#C6A56A]/50 to-transparent" />
        </div>

        {/* 2 Interactive Showcase Pavilions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Pavilion I: Cupid's Bow & Heart Tree Film */}
          <div className="group relative flex flex-col justify-between border border-[#C6A56A]/30 bg-[#15060E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-500 hover:border-[#C6A56A]/70 hover:shadow-[0_25px_60px_rgba(198,165,106,0.18)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3">
                <span className="flex items-center gap-2 text-[10px] tracking-[0.25em] text-[#C6A56A] uppercase font-sans">
                  <Film className="h-3.5 w-3.5 text-[#C6A56A]" />
                  PAVILION I · CINEMATIC FILM
                </span>
                <span className="text-[10px] tracking-widest text-[#D5A1A9]/70 uppercase font-sans">
                  4 ACTS
                </span>
              </div>

              {/* Visual Preview Banner */}
              <div
                onClick={() => setActiveModal("cupid")}
                className="relative aspect-[16/9] w-full overflow-hidden border border-[#C6A56A]/20 bg-gradient-to-br from-[#210912] via-[#461426] to-[#10090C] cursor-pointer group-hover:scale-[1.02] transition-transform duration-500 flex items-center justify-center"
              >
                {/* Visual Graphic Representation */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.3)_0%,_transparent_70%)]" />
                <div className="relative z-10 flex flex-col items-center gap-2 text-center p-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A56A] bg-[#210912]/90 text-[#C6A56A] shadow-xl group-hover:scale-110 transition-transform">
                    <Play className="h-6 w-6 ml-0.5 fill-[#C6A56A]" />
                  </div>
                  <span className="font-serif text-sm sm:text-base text-[#F4EDE1] tracking-wide">
                    Cupid&apos;s Arrow &amp; The Blossom Tree
                  </span>
                  <span className="text-[10px] font-sans tracking-widest text-[#D5A1A9]/80 uppercase">
                    Interactive Recurve Bow &amp; Canvas Tree
                  </span>
                </div>
              </div>

              <h3 className="font-serif text-2xl text-[#F4EDE1] font-normal pt-2">
                Cupid&apos;s Arrow &amp; The Blooming Heart Tree
              </h3>

              <p className="text-xs sm:text-sm text-[#F4EDE1]/80 font-sans leading-relaxed font-light">
                Draw Cupid&apos;s wooden recurve bow, release the winged golden heart arrow, and watch the heart burst into a cinematic rose flood that blooms into a living tree of hundreds of glowing blossoms.
              </p>
            </div>

            <div className="pt-6">
              <button
                onClick={() => setActiveModal("cupid")}
                className="w-full flex items-center justify-center gap-2 border border-[#C6A56A] bg-[#210912] px-6 py-3 text-xs font-sans tracking-[0.2em] text-[#F4EDE1] uppercase transition-all hover:bg-[#461426] hover:border-[#F4EDE1] shadow-lg"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#C6A56A]" />
                <span>Launch Cupid&apos;s Arrow Film</span>
              </button>
            </div>
          </div>

          {/* Pavilion II: Festive Celebration & Kawaii Mailbox */}
          <div className="group relative flex flex-col justify-between border border-[#C6A56A]/30 bg-[#15060E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-500 hover:border-[#C6A56A]/70 hover:shadow-[0_25px_60px_rgba(198,165,106,0.18)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3">
                <span className="flex items-center gap-2 text-[10px] tracking-[0.25em] text-[#C6A56A] uppercase font-sans">
                  <PartyPopper className="h-3.5 w-3.5 text-[#C6A56A]" />
                  PAVILION II · FESTIVE CELEBRATION
                </span>
                <span className="text-[10px] tracking-widest text-[#D5A1A9]/70 uppercase font-sans">
                  LOVE MAILBOX
                </span>
              </div>

              {/* Visual Preview Banner */}
              <div
                onClick={() => setActiveModal("festive")}
                className="relative aspect-[16/9] w-full overflow-hidden border border-[#C6A56A]/20 bg-gradient-to-br from-[#2b0818] via-[#520d2c] to-[#10090C] cursor-pointer group-hover:scale-[1.02] transition-transform duration-500 flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(225,29,72,0.35)_0%,_transparent_70%)]" />
                <div className="relative z-10 flex flex-col items-center gap-2 text-center p-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A56A] bg-[#210912]/90 text-[#C6A56A] shadow-xl group-hover:scale-110 transition-transform">
                    <Sparkles className="h-6 w-6 text-[#C6A56A]" />
                  </div>
                  <span className="font-serif text-sm sm:text-base text-[#F4EDE1] tracking-wide">
                    Festive Birthday &amp; Kawaii Mailbox
                  </span>
                  <span className="text-[10px] font-sans tracking-widest text-[#D5A1A9]/80 uppercase">
                    Balloons, Party Bunting &amp; Cat Letter
                  </span>
                </div>
              </div>

              <h3 className="font-serif text-2xl text-[#F4EDE1] font-normal pt-2">
                Festive Celebration &amp; Love Mailbox
              </h3>

              <p className="text-xs sm:text-sm text-[#F4EDE1]/80 font-sans leading-relaxed font-light">
                A joyful birthday celebration featuring hanging bunting flags, bouncy typography, party hat, balloons, floating heart cursor trails, and an animated love letter with cute stickers.
              </p>
            </div>

            <div className="pt-6">
              <button
                onClick={() => setActiveModal("festive")}
                className="w-full flex items-center justify-center gap-2 border border-[#C6A56A] bg-[#210912] px-6 py-3 text-xs font-sans tracking-[0.2em] text-[#F4EDE1] uppercase transition-all hover:bg-[#461426] hover:border-[#F4EDE1] shadow-lg"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#C6A56A]" />
                <span>Open Festive Birthday Mailbox</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN THEATER MODALS */}
      {activeModal === "cupid" && (
        <CupidTreeModule isModal={true} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === "festive" && (
        <FestiveCelebrationModule isModal={true} onClose={() => setActiveModal(null)} />
      )}
    </section>
  );
}