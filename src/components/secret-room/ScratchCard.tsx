"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Sparkles, Check, RotateCcw, ArrowRight, Heart, Timer as TimerIcon } from "lucide-react";
import confetti from "canvas-confetti";
import { CoupleChallenge, CATEGORY_DEFINITIONS } from "@/config/challenges";
import { romanticAudio } from "@/lib/audio";

interface ScratchCardProps {
  challenge: CoupleChallenge;
  onAccept: (challenge: CoupleChallenge) => void;
  onSkip: () => void;
  onTryAnother: () => void;
  onStartTimer?: (seconds: number) => void;
}

export default function ScratchCard({
  challenge,
  onAccept,
  onSkip,
  onTryAnother,
  onStartTimer,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [hasPlayedChime, setHasPlayedChime] = useState(false);

  const categoryInfo = CATEGORY_DEFINITIONS[challenge.category] || CATEGORY_DEFINITIONS.romantic;
  const isGolden = Boolean(challenge.isGolden);

  // Initialize Canvas with Metallic Burgundy / Champagne Gold Foil
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Fill Foil Surface
    if (isGolden) {
      const goldGrad = ctx.createLinearGradient(0, 0, width, height);
      goldGrad.addColorStop(0, "#C6A56A");
      goldGrad.addColorStop(0.3, "#E5C78A");
      goldGrad.addColorStop(0.7, "#9A783E");
      goldGrad.addColorStop(1, "#E5C78A");
      ctx.fillStyle = goldGrad;
    } else {
      const wineGrad = ctx.createLinearGradient(0, 0, width, height);
      wineGrad.addColorStop(0, "#2D0A17");
      wineGrad.addColorStop(0.5, "#461426");
      wineGrad.addColorStop(1, "#1A060E");
      ctx.fillStyle = wineGrad;
    }
    ctx.fillRect(0, 0, width, height);

    // Filigree Border
    ctx.strokeStyle = isGolden ? "#FFF9EB" : "#C6A56A";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    ctx.strokeStyle = isGolden ? "rgba(255,255,255,0.4)" : "rgba(198,165,106,0.3)";
    ctx.lineWidth = 0.75;
    ctx.strokeRect(12, 12, width - 24, height - 24);

    // Center Gold Emblem & Scratch Invitation Text
    ctx.fillStyle = isGolden ? "#10090C" : "#F4EDE1";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Glowing Heart Emblem
    ctx.font = "32px serif";
    ctx.fillText(isGolden ? "✨" : "❤️", width / 2, height / 2 - 24);

    // Header Text
    ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(
      isGolden ? "GOLDEN MYSTERY VOUCHER" : "SCRATCH TO REVEAL SURPRISE",
      width / 2,
      height / 2 + 16
    );

    // Subtitle Hint
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillStyle = isGolden ? "#241708" : "#C6A56A";
    ctx.fillText("Rub gently with finger or mouse", width / 2, height / 2 + 36);
  }, [isGolden]);

  useEffect(() => {
    initCanvas();
    setIsRevealed(false);
    setScratchPercent(0);
    setIsAccepted(false);
    setHasPlayedChime(false);
  }, [challenge.id, initCanvas]);

  // Check how much of canvas has been scratched
  const checkScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const sampleRate = 32; // Sample every 32nd pixel for 60fps performance
    let transparentCount = 0;
    let totalSampled = 0;

    for (let i = 3; i < data.length; i += 4 * sampleRate) {
      totalSampled++;
      if (data[i] === 0) {
        transparentCount++;
      }
    }

    const pct = Math.round((transparentCount / totalSampled) * 100);
    setScratchPercent(pct);

    // 55% Threshold: Automatically finish revealing
    if (pct >= 55) {
      setIsRevealed(true);
      ctx.clearRect(0, 0, width, height);

      if (!hasPlayedChime) {
        setHasPlayedChime(true);
        if (romanticAudio) {
          romanticAudio.playBoxOpenSound();
        }
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: isGolden
            ? ["#E5C78A", "#FFF9EB", "#C6A56A"]
            : ["#C6A56A", "#D5A1A9", "#F4EDE1", "#461426"],
        });
      }
    }
  }, [isRevealed, hasPlayedChime, isGolden]);

  // Handle Scratch Stroke
  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26 * dpr, 0, Math.PI * 2);
    ctx.fill();

    checkScratchPercentage();
  };

  // Pointer Event Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsScratching(true);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isScratching) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    setIsScratching(false);
  };

  const handleInstantReveal = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setIsRevealed(true);
    setScratchPercent(100);
    if (!hasPlayedChime) {
      setHasPlayedChime(true);
      if (romanticAudio) {
        romanticAudio.playBoxOpenSound();
      }
    }
  };

  const handleAcceptChallenge = () => {
    setIsAccepted(true);
    if (romanticAudio) {
      romanticAudio.playWhisperChime();
    }
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#C6A56A", "#D5A1A9", "#461426"],
    });
    onAccept(challenge);
  };

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto w-full max-w-lg overflow-hidden border p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.85)] transition-all duration-500 rounded-xl ${
        isGolden
          ? "border-[#E5C78A] bg-gradient-to-br from-[#2b1f0b] via-[#1a1205] to-[#10090C] shadow-[0_0_40px_rgba(229,199,138,0.25)]"
          : "border-[#C6A56A]/40 bg-gradient-to-br from-[#210912] via-[#15060E] to-[#10090C]"
      }`}
    >
      {/* Decorative Gold Header Bar */}
      <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryInfo.icon}</span>
          <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
            {categoryInfo.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-sans uppercase tracking-wider text-[#D5A1A9] border border-[#C6A56A]/30 px-2.5 py-0.5 rounded-full">
            {challenge.difficulty}
          </span>
          <span className="text-[10px] font-serif text-[#E5C78A] font-semibold">
            +{challenge.rewardPoints} PTS
          </span>
        </div>
      </div>

      {/* SCRATCH ARENA */}
      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#C6A56A]/30 bg-[#0d0408] shadow-inner flex flex-col justify-between p-5 sm:p-6 select-none">
        {/* UNDERNEATH LAYER: The Revealed Challenge Details */}
        <div className="relative z-0 flex flex-col justify-between h-full space-y-3">
          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-sans tracking-[0.2em] uppercase text-[#C6A56A]">
                {isGolden ? "✦ EXCLUSIVE GOLDEN REWARD" : "CHALLENGE UNVEILED"}
              </span>
              {challenge.suggestedDurationSeconds && (
                <span className="text-[10px] text-[#D5A1A9] flex items-center gap-1 font-serif">
                  <TimerIcon className="h-3 w-3" />
                  {challenge.suggestedDurationSeconds}s timer
                </span>
              )}
            </div>

            <h3 className="font-serif text-xl sm:text-2xl text-[#F4EDE1] font-normal leading-snug">
              {challenge.name}
            </h3>

            <p className="font-serif italic text-xs sm:text-sm text-[#F4EDE1]/90 leading-relaxed pt-1">
              &ldquo;{challenge.description}&rdquo;
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[#C6A56A]/15 pt-2 text-[10px] font-serif uppercase tracking-wider text-[#C6A56A]">
            <span>FOR SUBHANA &amp; TANVIR</span>
            <span>+{challenge.rewardPoints} LOVE POINTS</span>
          </div>
        </div>

        {/* TOP LAYER: Interactive Scratch Canvas */}
        {!isRevealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 z-10 h-full w-full cursor-crosshair touch-none transition-opacity duration-300"
          />
        )}
      </div>

      {/* Scratch Progress Bar */}
      {!isRevealed ? (
        <div className="mt-4 flex items-center justify-between text-[10px] font-sans text-[#D5A1A9] px-1">
          <div className="flex items-center gap-2">
            <span>Scratch Progress:</span>
            <div className="h-1.5 w-24 bg-[#10090C] rounded-full overflow-hidden border border-[#C6A56A]/20">
              <div
                className="h-full bg-gradient-to-r from-[#C6A56A] to-[#E5C78A] transition-all duration-150"
                style={{ width: `${Math.min(100, scratchPercent)}%` }}
              />
            </div>
            <span>{scratchPercent}%</span>
          </div>
          <button
            onClick={handleInstantReveal}
            className="text-[#C6A56A] hover:underline uppercase text-[9px] tracking-wider"
          >
            Quick Reveal
          </button>
        </div>
      ) : (
        <div className="mt-4 text-center text-[10px] font-serif uppercase tracking-widest text-[#E5C78A] flex items-center justify-center gap-1.5">
          <Sparkles className="h-3 w-3" />
          <span>Challenge Revealed! Choose Your Action Below:</span>
        </div>
      )}

      {/* Action Controls Row */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C6A56A]/20">
        <button
          onClick={onTryAnother}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C6A56A]/30 bg-[#15060E] px-4 py-1.5 text-xs font-serif uppercase tracking-wider text-[#D5A1A9] hover:border-[#C6A56A] hover:text-[#F4EDE1] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#C6A56A]" />
          <span>Try Another</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Optional Timer Trigger if duration specified */}
          {challenge.suggestedDurationSeconds && onStartTimer && (
            <button
              onClick={() => onStartTimer(challenge.suggestedDurationSeconds!)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C6A56A]/40 bg-[#210912] px-3.5 py-1.5 text-xs font-serif text-[#E5C78A] hover:bg-[#461426] transition-colors"
              title="Start Challenge Countdown Timer"
            >
              <TimerIcon className="h-3.5 w-3.5" />
              <span>{challenge.suggestedDurationSeconds}s Timer</span>
            </button>
          )}

          <button
            onClick={onSkip}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#C6A56A]/20 bg-[#10090C] px-3.5 py-1.5 text-xs font-serif text-[#D5A1A9]/70 hover:text-white transition-colors"
          >
            <span>Skip</span>
          </button>

          <button
            onClick={handleAcceptChallenge}
            disabled={isAccepted}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-5 py-2 text-xs font-serif uppercase tracking-widest transition-all shadow-md ${
              isAccepted
                ? "border-green-600/50 bg-green-950/60 text-green-300 cursor-default"
                : "border-[#C6A56A] bg-gradient-to-r from-[#461426] via-[#2d0c18] to-[#210912] text-[#F4EDE1] hover:brightness-110 active:scale-95"
            }`}
          >
            {isAccepted ? (
              <>
                <Check className="h-3.5 w-3.5 text-green-400" />
                <span>Accepted (+{challenge.rewardPoints} pts)</span>
              </>
            ) : (
              <>
                <Heart className="h-3.5 w-3.5 text-[#C6A56A] fill-[#C6A56A]" />
                <span>Accept (+{challenge.rewardPoints} pts)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
