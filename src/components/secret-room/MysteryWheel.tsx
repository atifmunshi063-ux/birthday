"use client";

import React, { useState, useCallback } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import confetti from "canvas-confetti";
import { ChallengeCategory, CATEGORY_DEFINITIONS } from "@/config/challenges";
import { romanticAudio } from "@/lib/audio";

export interface WheelCategoryItem {
  id: ChallengeCategory;
  label: string;
  icon: string;
  fill: string;
  accent: string;
}

export const WHEEL_CATEGORIES: WheelCategoryItem[] = [
  { id: "romantic", label: "Romantic", icon: "❤️", fill: "#461426", accent: "#E5C78A" },
  { id: "blush", label: "Blush", icon: "😳", fill: "#2B0B19", accent: "#F472B6" },
  { id: "truth-dare", label: "Truth", icon: "🎭", fill: "#3D1728", accent: "#C6A56A" },
  { id: "penguin", label: "Penguin", icon: "🐧", fill: "#162836", accent: "#67E8F9" },
  { id: "mystery", label: "Mystery", icon: "🎁", fill: "#38270F", accent: "#E2C974" },
  { id: "surprise", label: "Surprise", icon: "✨", fill: "#431828", accent: "#F3A953" },
];

const SLICE_ANGLE = 360 / WHEEL_CATEGORIES.length; // 60 degrees

interface MysteryWheelProps {
  selectedCategory: ChallengeCategory | null;
  onCategorySelected: (category: ChallengeCategory) => void;
  onSpinStart?: () => void;
}

export default function MysteryWheel({
  selectedCategory,
  onCategorySelected,
  onSpinStart,
}: MysteryWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const handleSpin = useCallback(() => {
    if (isSpinning) return;

    setIsSpinning(true);
    onSpinStart?.();

    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
      romanticAudio.playCinematicSweep();
    }

    // Pick random target category (0 to 5)
    const randomIndex = Math.floor(Math.random() * WHEEL_CATEGORIES.length);
    const chosen = WHEEL_CATEGORIES[randomIndex];

    // Pointer is at 12 o'clock (0° from top).
    // Slice idx center is at midAngle = idx * 60 + 30 degrees clockwise from 12 o'clock.
    const midAngle = randomIndex * SLICE_ANGLE + SLICE_ANGLE / 2;
    const targetRemainder = (360 - (midAngle % 360)) % 360;
    const currentRemainder = rotation % 360;

    let additionalDeg = targetRemainder - currentRemainder;
    if (additionalDeg <= 0) additionalDeg += 360;

    // 5 to 7 full rotations + calculated offset
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const targetRotation = rotation + extraSpins * 360 + additionalDeg;

    setRotation(targetRotation);

    setTimeout(() => {
      setIsSpinning(false);
      onCategorySelected(chosen.id);

      if (romanticAudio) {
        romanticAudio.playWhisperChime();
      }

      confetti({
        particleCount: 55,
        spread: 70,
        origin: { y: 0.5 },
        colors: ["#C6A56A", "#D5A1A9", "#E5C78A", "#461426", "#FFF9EB"],
      });
    }, 4200);
  }, [isSpinning, onSpinStart, rotation, onCategorySelected]);

  const activeCategoryDef = selectedCategory
    ? CATEGORY_DEFINITIONS[selectedCategory] || CATEGORY_DEFINITIONS.romantic
    : null;

  return (
    <div className="flex flex-col items-center justify-between w-full max-w-md mx-auto h-full select-none">
      {/* Title Header */}
      <div className="text-center space-y-1 mb-2">
        <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A] block">
          CENTRAL ORACLE OF DESTINY
        </span>
        <h3 className="font-cormorant text-2xl sm:text-3xl text-[#F4EDE1] leading-tight">
          The Mystery Spinning Wheel
        </h3>
        <p className="text-[11px] sm:text-xs text-[#D5A1A9] font-serif italic">
          Spin to let destiny choose tonight&apos;s romantic adventure.
        </p>
      </div>

      {/* WHEEL CHASSIS & BEZEL WITH SAFE POINTER CLEARANCE */}
      <div className="relative flex items-center justify-center pt-7 pb-2 w-full my-auto">
        {/* TOP POINTER (Fixed at 12 o&apos;clock, safe within container bounds) */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
          {/* Top Brass Pin */}
          <div className="h-3.5 w-3.5 rounded-full border border-[#FFF9EB] bg-gradient-to-br from-[#FFF9EB] via-[#E5C78A] to-[#8E692D] shadow-md" />
          {/* Golden Arrowhead */}
          <div className="w-0 h-0 border-l-[11px] border-l-transparent border-r-[11px] border-r-transparent border-t-[20px] border-t-[#FFF9EB] -mt-1 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
        </div>

        {/* Outer Circular Frame with Rivets & Golden Bezel (Responsive aspect-square) */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 max-w-full aspect-square rounded-full border-[5px] border-[#C6A56A] p-2 bg-gradient-to-tr from-[#15060E] via-[#2A0C1A] to-[#12050B] shadow-[0_0_50px_rgba(198,165,106,0.3),inset_0_0_25px_rgba(0,0,0,0.85)]">
          {/* Metallic Rim Rivets (24 gold studs) */}
          <div className="pointer-events-none absolute inset-0 rounded-full">
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 360) / 24;
              const rad = (angle * Math.PI) / 180;
              // Rivet orbit radius ~ 48.5%
              const x = 50 + 47.8 * Math.cos(rad);
              const y = 50 + 47.8 * Math.sin(rad);
              return (
                <div
                  key={i}
                  className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFF9EB]/80 bg-gradient-to-br from-[#FFF9EB] via-[#C6A56A] to-[#8E692D] shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                  style={{ left: `${x}%`, top: `${y}%` }}
                />
              );
            })}
          </div>

          {/* Rotating SVG Wheel */}
          <div
            className="h-full w-full rounded-full overflow-hidden shadow-2xl"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? "transform 4.2s cubic-bezier(0.12, 0.8, 0.15, 1)"
                : "none",
            }}
          >
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <defs>
                <radialGradient id="wheelCenterShade" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(0,0,0,0.45)" />
                  <stop offset="70%" stopColor="rgba(0,0,0,0.15)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.6)" />
                </radialGradient>
              </defs>

              {WHEEL_CATEGORIES.map((cat, idx) => {
                const startAngle = idx * SLICE_ANGLE;
                const endAngle = (idx + 1) * SLICE_ANGLE;
                const midAngle = startAngle + SLICE_ANGLE / 2;

                const startRad = ((startAngle - 90) * Math.PI) / 180;
                const endRad = ((endAngle - 90) * Math.PI) / 180;

                const x1 = 100 + 100 * Math.cos(startRad);
                const y1 = 100 + 100 * Math.sin(startRad);
                const x2 = 100 + 100 * Math.cos(endRad);
                const y2 = 100 + 100 * Math.sin(endRad);

                const isSelected = selectedCategory === cat.id && !isSpinning;

                return (
                  <g key={cat.id}>
                    {/* Slice Wedge */}
                    <path
                      d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                      fill={cat.fill}
                      stroke="#C6A56A"
                      strokeWidth="1.2"
                      className="transition-colors duration-300"
                    />

                    {/* Active Slice Golden Glow Overlay */}
                    {isSelected && (
                      <path
                        d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                        fill="rgba(198, 165, 106, 0.22)"
                        stroke="#FFF9EB"
                        strokeWidth="1.8"
                      />
                    )}

                    {/* Radial Content Group aligned along midAngle */}
                    <g transform={`rotate(${midAngle} 100 100)`}>
                      {/* Category Icon at radius ~ 68 */}
                      <text
                        x="100"
                        y="34"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="14"
                        className="select-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        {cat.icon}
                      </text>

                      {/* Category Label at radius ~ 46 */}
                      <text
                        x="100"
                        y="54"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="8.5"
                        fill="#F4EDE1"
                        fontWeight="700"
                        letterSpacing="0.08em"
                        className="font-serif select-none filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                      >
                        {cat.label.toUpperCase()}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Shading Overlay for 3D depth */}
              <circle cx="100" cy="100" r="100" fill="url(#wheelCenterShade)" />
            </svg>
          </div>

          {/* Golden Center Hub / Interactive Spin Button */}
          <button
            onClick={handleSpin}
            disabled={isSpinning}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-20 w-20 sm:h-22 sm:w-22 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#FFF9EB] bg-gradient-to-br from-[#FFF9EB] via-[#C6A56A] to-[#8E692D] text-[#12050B] shadow-[0_8px_30px_rgba(0,0,0,0.95),inset_0_2px_6px_rgba(255,255,255,0.7)] transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed group"
            aria-label="Spin the mystery wheel"
          >
            <span className="font-serif text-[11px] sm:text-xs font-bold tracking-widest uppercase">
              {isSpinning ? "SPINNING" : "SPIN"}
            </span>
            <Sparkles className="h-3.5 w-3.5 mt-0.5 text-[#12050B] group-hover:rotate-12 transition-transform" />
            <div className="absolute inset-0 rounded-full border border-black/25 pointer-events-none" />
          </button>
        </div>
      </div>

      {/* Selected Category Outcome Banner & Spin Again Control */}
      <div className="w-full mt-3 space-y-2">
        {activeCategoryDef ? (
          <div className="p-3 border border-[#C6A56A]/50 bg-gradient-to-r from-[#210912] via-[#2d0c18] to-[#15060E] rounded-xl text-center shadow-lg transition-all">
            <span className="text-[9px] font-serif uppercase tracking-[0.25em] text-[#C6A56A] block mb-0.5">
              CURRENT CATEGORY
            </span>
            <div className="flex items-center justify-center gap-2">
              <span className="text-xl">{activeCategoryDef.icon}</span>
              <h4 className="font-serif text-sm sm:text-base text-[#F4EDE1] font-semibold">
                {activeCategoryDef.name}
              </h4>
            </div>
            <p className="text-[10px] text-[#D5A1A9] font-serif italic line-clamp-1 mt-0.5">
              {activeCategoryDef.subtitle}
            </p>
          </div>
        ) : (
          <div className="p-2.5 border border-[#C6A56A]/20 bg-[#15060E]/80 rounded-xl text-center">
            <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]/80">
              CLICK SPIN TO DECIDE
            </span>
          </div>
        )}

        {/* Spin Again Button */}
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C6A56A]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-4 py-2.5 text-xs font-serif uppercase tracking-[0.18em] text-[#F4EDE1] shadow-md transition-all hover:border-[#C6A56A] hover:brightness-110 active:scale-98 disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className={`h-3.5 w-3.5 text-[#C6A56A] ${isSpinning ? "animate-spin" : ""}`} />
          <span>{isSpinning ? "Fate in Motion..." : "Spin Again ↺"}</span>
        </button>
      </div>
    </div>
  );
}
