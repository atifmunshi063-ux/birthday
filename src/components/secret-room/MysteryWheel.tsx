"use client";

import React, { useState, useRef } from "react";
import { Sparkles, Play } from "lucide-react";
import confetti from "canvas-confetti";
import { ChallengeCategory, CATEGORY_DEFINITIONS } from "@/config/challenges";
import { romanticAudio } from "@/lib/audio";

interface MysteryWheelProps {
  onCategorySelected: (category: ChallengeCategory) => void;
}

const CATEGORIES: ChallengeCategory[] = [
  "romantic",
  "blush",
  "truth-dare",
  "penguin",
  "mystery",
];

const SLICE_ANGLE = 360 / CATEGORIES.length; // 72 degrees

export default function MysteryWheel({ onCategorySelected }: MysteryWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory | null>(null);

  const handleSpin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setSelectedCategory(null);

    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
      romanticAudio.playCinematicSweep();
    }

    // Pick random target category
    const randomIndex = Math.floor(Math.random() * CATEGORIES.length);
    const chosenCategory = CATEGORIES[randomIndex];

    // Calculate target angle to land the chosen slice at top pointer (270 degrees or top 0)
    // Extra rotations: 5 to 8 full spins (1800 - 2880 degrees)
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const sliceCenter = randomIndex * SLICE_ANGLE + SLICE_ANGLE / 2;
    // Top pointer is at 270 deg or we invert: 360 - sliceCenter
    const targetDeg = rotation + extraSpins * 360 + (360 - sliceCenter);

    setRotation(targetDeg);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedCategory(chosenCategory);

      if (romanticAudio) {
        romanticAudio.playWhisperChime();
      }

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.55 },
        colors: ["#C6A56A", "#D5A1A9", "#E5C78A", "#461426"],
      });

      onCategorySelected(chosenCategory);
    }, 4200);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center space-y-1">
        <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
          CHANCE &amp; DESTINY
        </span>
        <h3 className="font-serif text-2xl text-[#F4EDE1]">
          The Mystery Spinning Wheel
        </h3>
        <p className="text-xs text-[#D5A1A9] font-serif italic">
          Spin to let fate choose tonight&apos;s romantic adventure.
        </p>
      </div>

      {/* Wheel Arena */}
      <div className="relative flex items-center justify-center">
        {/* Top Antique Gold Pointer */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-[#E5C78A] filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]" />
          <div className="h-2 w-2 rounded-full bg-[#FFF9EB] -mt-1" />
        </div>

        {/* Outer Golden Ring */}
        <div className="h-72 w-72 sm:h-80 sm:w-80 rounded-full border-4 border-[#C6A56A] p-2 bg-gradient-to-tr from-[#210912] via-[#461426] to-[#10090C] shadow-[0_0_50px_rgba(198,165,106,0.35)]">
          {/* Rotating SVG Wheel */}
          <div
            className="h-full w-full rounded-full overflow-hidden shadow-inner"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? "transform 4.2s cubic-bezier(0.12, 0.8, 0.15, 1)"
                : "none",
            }}
          >
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {CATEGORIES.map((catKey, idx) => {
                const info = CATEGORY_DEFINITIONS[catKey];
                const startAngle = idx * SLICE_ANGLE;
                const endAngle = (idx + 1) * SLICE_ANGLE;
                const startRad = ((startAngle - 90) * Math.PI) / 180;
                const endRad = ((endAngle - 90) * Math.PI) / 180;

                const x1 = 50 + 50 * Math.cos(startRad);
                const y1 = 50 + 50 * Math.sin(startRad);
                const x2 = 50 + 50 * Math.cos(endRad);
                const y2 = 50 + 50 * Math.sin(endRad);

                const midAngle = startAngle + SLICE_ANGLE / 2;
                const midRad = ((midAngle - 90) * Math.PI) / 180;
                const textX = 50 + 32 * Math.cos(midRad);
                const textY = 50 + 32 * Math.sin(midRad);

                const colors = ["#461426", "#2B0B19", "#3D1728", "#1E293B", "#38270F"];
                const sliceFill = colors[idx % colors.length];

                return (
                  <g key={catKey}>
                    <path
                      d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                      fill={sliceFill}
                      stroke="#C6A56A"
                      strokeWidth="0.75"
                    />
                    <text
                      x={textX}
                      y={textY}
                      fill="#F4EDE1"
                      fontSize="6"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle}, ${textX}, ${textY})`}
                    >
                      {info.icon}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Center Golden Hub / Spin Trigger Button */}
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className="absolute z-20 flex h-18 w-18 sm:h-20 sm:w-20 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#FFF9EB] bg-gradient-to-br from-[#E5C78A] via-[#C6A56A] to-[#8E692D] text-[#10090C] shadow-[0_5px_25px_rgba(0,0,0,0.9)] transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed"
          aria-label="Spin the mystery wheel"
        >
          <span className="font-serif text-[11px] sm:text-xs font-bold tracking-widest uppercase">
            {isSpinning ? "SPINNING" : "SPIN"}
          </span>
          <Sparkles className="h-3 w-3 mt-0.5 text-[#10090C]" />
        </button>
      </div>

      {/* Selected Category Outcome Banner */}
      {selectedCategory && (
        <div className="p-3 border border-[#C6A56A] bg-[#210912] rounded-lg text-center animate-fade-in space-y-1">
          <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]">
            WHEEL HAS SPOKEN
          </span>
          <p className="font-serif text-lg text-[#F4EDE1]">
            {CATEGORY_DEFINITIONS[selectedCategory].icon}{" "}
            {CATEGORY_DEFINITIONS[selectedCategory].name}
          </p>
        </div>
      )}
    </div>
  );
}
