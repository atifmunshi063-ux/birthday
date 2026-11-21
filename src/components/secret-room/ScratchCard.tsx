"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Sparkles, Check, RotateCcw, Heart, Timer as TimerIcon } from "lucide-react";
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
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [isFoilReady, setIsFoilReady] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [hasPlayedChime, setHasPlayedChime] = useState(false);

  const hasPaintedFoilRef = useRef(false);
  const strokeCountRef = useRef(0);

  const categoryInfo = CATEGORY_DEFINITIONS[challenge.category] || CATEGORY_DEFINITIONS.romantic;
  const isGolden = Boolean(challenge.isGolden);

  // Initialize Canvas with Metallic Burgundy / Champagne Gold Foil
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const arena = arenaRef.current;
    if (!canvas || !arena) return;

    const rect = arena.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    // If container not yet measured, retry on next animation frame
    if (width === 0 || height === 0) {
      requestAnimationFrame(initCanvas);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = "source-over";

    // Fill Foil Surface with luxury metallic gradient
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

    // Filigree Borders
    ctx.strokeStyle = isGolden ? "#FFF9EB" : "#C6A56A";
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, width - 12, height - 12);

    ctx.strokeStyle = isGolden ? "rgba(255,255,255,0.4)" : "rgba(198,165,106,0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    // Center Gold Emblem & Scratch Invitation Text
    ctx.fillStyle = isGolden ? "#10090C" : "#F4EDE1";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Glowing Heart / Star Emblem
    ctx.font = "32px serif";
    ctx.fillText(isGolden ? "✨" : "❤️", width / 2, height / 2 - 24);

    // Main Invitation Text
    ctx.font = "bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(
      isGolden ? "GOLDEN MYSTERY VOUCHER" : "SCRATCH TO REVEAL PHOTO",
      width / 2,
      height / 2 + 12
    );

    // Subtitle Hint
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillStyle = isGolden ? "#241708" : "#C6A56A";
    ctx.fillText("Rub gently with finger or mouse", width / 2, height / 2 + 32);

    hasPaintedFoilRef.current = true;
    strokeCountRef.current = 0;
    setScratchPercent(0);
    setIsFoilReady(true);
  }, [isGolden]);

  // Reset & reinitialize when challenge changes
  useEffect(() => {
    setIsRevealed(false);
    setIsFoilReady(false);
    setScratchPercent(0);
    setIsAccepted(false);
    setHasPlayedChime(false);
    hasPaintedFoilRef.current = false;
    strokeCountRef.current = 0;

    const rafId = requestAnimationFrame(() => {
      initCanvas();
    });

    const arena = arenaRef.current;
    let observer: ResizeObserver | null = null;
    if (arena) {
      observer = new ResizeObserver(() => {
        if (!hasPaintedFoilRef.current) {
          initCanvas();
        }
      });
      observer.observe(arena);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [challenge.id, initCanvas]);

  // Check how much of canvas has been scratched (requires at least 5 scratch strokes to evaluate)
  const checkScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed || !hasPaintedFoilRef.current || strokeCountRef.current < 5) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    if (width === 0 || height === 0) return;

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    if (!data || data.length < 100) return;

    const sampleRate = 32;
    let transparentCount = 0;
    let totalSampled = 0;

    for (let i = 3; i < data.length; i += 4 * sampleRate) {
      totalSampled++;
      if (data[i] === 0) {
        transparentCount++;
      }
    }

    if (totalSampled < 50) return;

    const pct = Math.round((transparentCount / totalSampled) * 100);
    setScratchPercent(pct);

    // 55% Threshold: Automatically complete reveal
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
          spread: 75,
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
    if (!canvas || isRevealed || !hasPaintedFoilRef.current) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26 * dpr, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;

    // Only compute percentage once real scratch motion is underway
    if (strokeCountRef.current >= 5) {
      checkScratchPercentage();
    }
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

  const imageSource = challenge.imageUrl || "/challenges/challenge-01.png";

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-md sm:max-w-lg mx-auto overflow-hidden border p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-all duration-300 rounded-2xl ${
        isGolden
          ? "border-[#E5C78A] bg-gradient-to-br from-[#2b1f0b] via-[#1a1205] to-[#10090C] shadow-[0_0_35px_rgba(229,199,138,0.2)]"
          : "border-[#C6A56A]/40 bg-gradient-to-br from-[#210912] via-[#15060E] to-[#10090C]"
      }`}
    >
      {/* Top Category & Points Bar */}
      <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryInfo.icon}</span>
          <div>
            <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.2em] text-[#C6A56A] font-semibold">
              {categoryInfo.name}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-sans uppercase tracking-wider text-[#D5A1A9] border border-[#C6A56A]/30 px-2 py-0.5 rounded-full">
            {challenge.difficulty}
          </span>
          <span className="text-[10px] font-serif text-[#E5C78A] font-semibold">
            +{challenge.rewardPoints} PTS
          </span>
        </div>
      </div>

      {/* SCRATCH ARENA: Image Layer Underneath + Foil Canvas On Top */}
      <div
        ref={arenaRef}
        className="relative aspect-[500/384] w-full max-h-[240px] sm:max-h-[270px] overflow-hidden rounded-xl border-2 border-[#C6A56A]/40 bg-[#15060E] shadow-2xl select-none mx-auto"
      >
        {/* UNDERNEATH LAYER: The Real Couple Photo */}
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-white p-2">
          <img
            src={imageSource}
            alt={challenge.name}
            className="h-full w-full object-contain filter contrast-105"
            loading="eager"
          />
        </div>

        {/* STATIC SHROUD: Solid Cover preventing any photo flash before foil is ready */}
        {!isRevealed && !isFoilReady && (
          <div
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-4 border border-[#C6A56A]/50 ${
              isGolden
                ? "bg-gradient-to-br from-[#C6A56A] via-[#E5C78A] to-[#8E692D]"
                : "bg-gradient-to-br from-[#2D0A17] via-[#461426] to-[#1A060E]"
            }`}
          >
            <span className="text-3xl mb-2">{isGolden ? "✨" : "❤️"}</span>
            <span className="text-xs font-serif uppercase tracking-widest text-[#F4EDE1] font-semibold">
              {isGolden ? "GOLDEN MYSTERY VOUCHER" : "SCRATCH TO REVEAL PHOTO"}
            </span>
            <span className="text-[10px] font-serif italic text-[#E5C78A] mt-1">
              Preparing secret card...
            </span>
          </div>
        )}

        {/* TOP LAYER: Interactive Scratch Foil Canvas */}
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
        <div className="mt-2.5 flex items-center justify-between text-[10px] font-sans text-[#D5A1A9] px-1">
          <div className="flex items-center gap-2">
            <span>Scratch to reveal:</span>
            <div className="h-1.5 w-24 bg-[#10090C] rounded-full overflow-hidden border border-[#C6A56A]/20">
              <div
                className="h-full bg-gradient-to-r from-[#C6A56A] to-[#E5C78A] transition-all duration-150"
                style={{ width: `${Math.min(100, scratchPercent)}%` }}
              />
            </div>
            <span className="font-mono text-[#E5C78A]">{scratchPercent}%</span>
          </div>
          <button
            onClick={handleInstantReveal}
            className="text-[#C6A56A] hover:underline uppercase text-[9px] tracking-wider"
          >
            Quick Reveal ✦
          </button>
        </div>
      ) : (
        <div className="mt-2.5 text-center text-[10px] font-serif uppercase tracking-widest text-[#E5C78A] flex items-center justify-center gap-1.5">
          <Sparkles className="h-3 w-3" />
          <span>Card Fully Revealed! Choose Your Action Below:</span>
        </div>
      )}

      {/* Challenge Title & Detailed Description Inscribed Below */}
      <div className="mt-3 space-y-1.5 text-left bg-[#15060E]/90 p-3.5 sm:p-4 rounded-xl border border-[#C6A56A]/25 shadow-inner">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-sans tracking-[0.2em] uppercase text-[#C6A56A]">
            {isGolden ? "✦ EXCLUSIVE GOLDEN REWARD" : "CHALLENGE CARD"}
          </span>
          {challenge.suggestedDurationSeconds && (
            <span className="text-[10px] text-[#D5A1A9] flex items-center gap-1 font-serif">
              <TimerIcon className="h-3 w-3" />
              {challenge.suggestedDurationSeconds}s timer
            </span>
          )}
        </div>

        {isRevealed ? (
          <div className="space-y-1 animate-fade-in">
            <h3 className="font-cormorant text-lg sm:text-xl text-[#F4EDE1] font-semibold leading-snug">
              {challenge.name}
            </h3>
            <p className="font-serif italic text-xs sm:text-sm text-[#F4EDE1]/90 leading-relaxed">
              &ldquo;{challenge.description}&rdquo;
            </p>
          </div>
        ) : (
          <div className="space-y-1 py-1">
            <h3 className="font-cormorant text-base sm:text-lg text-[#E5C78A] font-medium leading-snug flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A56A] animate-pulse" />
              <span>✦ Hidden Romantic Quest ✦</span>
            </h3>
            <p className="font-serif italic text-xs text-[#D5A1A9]/75 leading-relaxed">
              Scratch away at least 55% of the foil above to reveal the illustration and read tonight&apos;s full secret challenge...
            </p>
          </div>
        )}
      </div>

      {/* Action Controls Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#C6A56A]/20">
        <button
          onClick={onTryAnother}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#C6A56A]/30 bg-[#15060E] px-3.5 py-1 text-xs font-serif uppercase tracking-wider text-[#D5A1A9] hover:border-[#C6A56A] hover:text-[#F4EDE1] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#C6A56A]" />
          <span>Try Another</span>
        </button>

        <div className="flex items-center gap-2">
          {challenge.suggestedDurationSeconds && onStartTimer && (
            <button
              onClick={() => onStartTimer(challenge.suggestedDurationSeconds!)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#C6A56A]/40 bg-[#210912] px-3 py-1 text-xs font-serif text-[#E5C78A] hover:bg-[#461426] transition-colors"
              title="Start Challenge Countdown Timer"
            >
              <TimerIcon className="h-3.5 w-3.5" />
              <span>{challenge.suggestedDurationSeconds}s Timer</span>
            </button>
          )}

          <button
            onClick={onSkip}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#C6A56A]/20 bg-[#10090C] px-3 py-1 text-xs font-serif text-[#D5A1A9]/70 hover:text-white transition-colors"
          >
            <span>Skip</span>
          </button>

          <button
            onClick={handleAcceptChallenge}
            disabled={isAccepted}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-serif uppercase tracking-widest transition-all shadow-md ${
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
