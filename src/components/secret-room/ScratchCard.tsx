"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Sparkles, Check, RotateCcw, Heart, Lock, Timer as TimerIcon } from "lucide-react";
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
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const isRevealedRef = useRef(false);

  const categoryInfo = CATEGORY_DEFINITIONS[challenge.category] || CATEGORY_DEFINITIONS.romantic;
  const isGolden = Boolean(challenge.isGolden);

  useEffect(() => {
    isRevealedRef.current = isRevealed;
  }, [isRevealed]);

  // Initialize Canvas with Metallic Burgundy / Champagne Gold Foil
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const arena = arenaRef.current;
    if (!canvas || !arena) return;

    const rect = arena.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    if (width <= 0 || height <= 0) {
      requestAnimationFrame(initCanvas);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    lastSizeRef.current = { width, height };

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    // Fill Foil Surface with luxury metallic gradient
    if (isGolden) {
      const goldGrad = ctx.createLinearGradient(0, 0, width, height);
      goldGrad.addColorStop(0, "#E8C77D");
      goldGrad.addColorStop(0.3, "#FFF9EB");
      goldGrad.addColorStop(0.7, "#9A783E");
      goldGrad.addColorStop(1, "#E8C77D");
      ctx.fillStyle = goldGrad;
    } else {
      const wineGrad = ctx.createLinearGradient(0, 0, width, height);
      wineGrad.addColorStop(0, "#35132D");
      wineGrad.addColorStop(0.5, "#461426");
      wineGrad.addColorStop(1, "#130B20");
      ctx.fillStyle = wineGrad;
    }
    ctx.fillRect(0, 0, width, height);

    // Filigree Borders
    ctx.strokeStyle = isGolden ? "#FFF9EB" : "#E8C77D";
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, width - 12, height - 12);

    ctx.strokeStyle = isGolden ? "rgba(255,255,255,0.4)" : "rgba(135, 91, 255, 0.4)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    // Center Gold Emblem & Scratch Invitation Text
    ctx.fillStyle = isGolden ? "#130B20" : "#F4EDE1";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "30px serif";
    ctx.fillText(isGolden ? "✨" : "❤️", width / 2, height / 2 - 20);

    ctx.font = "bold 12px sans-serif";
    ctx.fillText(
      isGolden ? "SCRATCH TO REVEAL GOLDEN CARD" : "SCRATCH WITH LOVE TO REVEAL",
      width / 2,
      height / 2 + 18
    );

    ctx.font = "italic 11px Georgia, serif";
    ctx.fillStyle = isGolden ? "rgba(19, 11, 32, 0.75)" : "rgba(232, 199, 125, 0.85)";
    ctx.fillText("✦ Hold & gently drag across the surface ✦", width / 2, height / 2 + 38);

    hasPaintedFoilRef.current = true;
    setIsFoilReady(true);
  }, [isGolden]);

  // Re-init canvas when challenge changes
  useEffect(() => {
    setIsRevealed(false);
    isRevealedRef.current = false;
    setIsFoilReady(false);
    setScratchPercent(0);
    setIsAccepted(false);
    setHasPlayedChime(false);
    hasPaintedFoilRef.current = false;
    strokeCountRef.current = 0;
    lastPosRef.current = null;
    lastSizeRef.current = { width: 0, height: 0 };

    const timer = setTimeout(() => {
      initCanvas();
    }, 60);

    return () => clearTimeout(timer);
  }, [challenge.id, initCanvas]);

  // Window resize observer: only re-paint if dimensions meaningfully changed and user hasn't started scratching
  useEffect(() => {
    if (!arenaRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (isRevealedRef.current || !hasPaintedFoilRef.current || strokeCountRef.current > 0) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.round(entry.contentRect.width);
      const nextH = Math.round(entry.contentRect.height);
      const prev = lastSizeRef.current;
      if (Math.abs(nextW - prev.width) > 4 || Math.abs(nextH - prev.height) > 4) {
        initCanvas();
      }
    });
    observer.observe(arenaRef.current);
    return () => observer.disconnect();
  }, [initCanvas]);

  // Check scratch percentage
  const checkScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealedRef.current) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      const totalPixels = pixels.length / 4;
      let transparentPixels = 0;

      // Sample every 16th pixel for performance
      for (let i = 3; i < pixels.length; i += 64) {
        if (pixels[i] < 128) {
          transparentPixels += 16;
        }
      }

      const percent = Math.min(100, Math.round((transparentPixels / totalPixels) * 100));
      setScratchPercent(percent);

      if (percent >= 50 && !isRevealedRef.current) {
        isRevealedRef.current = true;
        setIsRevealed(true);
        if (romanticAudio && !hasPlayedChime) {
          setHasPlayedChime(true);
          romanticAudio.playBoxOpenSound();
        }
        confetti({
          particleCount: isGolden ? 120 : 60,
          spread: 80,
          origin: { y: 0.6 },
          colors: isGolden
            ? ["#E8C77D", "#FFF9EB", "#C6A56A", "#FFE082"]
            : ["#FF65A6", "#875BFF", "#39DDE0", "#E8C77D"],
        });
      }
    } catch {
      // ignore
    }
  }, [hasPlayedChime, isGolden]);

  // Handle Scratch Stroke using CSS pixel coords (canvas ctx already scaled by DPR)
  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealedRef.current || !hasPaintedFoilRef.current) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Ensure transform matches DPR exactly once (fixes 4x Retina offset bug)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 48;

    const prev = lastPosRef.current;
    if (prev) {
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPosRef.current = { x, y };

    strokeCountRef.current += 1;

    if (strokeCountRef.current % 3 === 0) {
      checkScratchPercentage();
    }
  };

  // Pointer Event Handlers with setPointerCapture
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    lastPosRef.current = null;
    setIsScratching(true);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isScratching) return;
    e.preventDefault();
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    setIsScratching(false);
    lastPosRef.current = null;
    checkScratchPercentage();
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
    if (isAccepted || !isRevealed) return;
    setIsAccepted(true);
    if (romanticAudio) {
      romanticAudio.playWhisperChime();
    }
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#39DDE0", "#FF65A6", "#E8C77D"],
    });
    onAccept(challenge);
  };

  const imageSource = challenge.imageUrl || "/challenges/challenge-01.png";

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-md sm:max-w-lg mx-auto overflow-hidden border p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-all duration-300 rounded-3xl ${
        isGolden
          ? "border-[#E8C77D]/70 bg-gradient-to-br from-[#2B1F0B] via-[#1A1205] to-[#0B0410] shadow-[0_0_35px_rgba(232,199,125,0.25)]"
          : "border-white/[0.08] bg-gradient-to-br from-[#250E22]/90 via-[#180A20]/90 to-[#0A0310]/95"
      }`}
    >
      {/* Top Category & Points Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryInfo.icon}</span>
          <div>
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold">
              {categoryInfo.name}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono uppercase tracking-wider text-[#39DDE0] border border-[#39DDE0]/30 px-2 py-0.5 rounded-full bg-[#39DDE0]/10 font-bold">
            {challenge.difficulty}
          </span>
          <span className="text-xs font-mono text-[#E8C77D] font-bold">
            +{challenge.rewardPoints} PTS
          </span>
        </div>
      </div>

      {/* SCRATCH ARENA: Image Layer Underneath + Foil Canvas On Top */}
      <div
        ref={arenaRef}
        className="relative aspect-[500/384] w-full max-h-[230px] sm:max-h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B0410] shadow-2xl select-none mx-auto touch-none"
      >
        {/* UNDERNEATH LAYER: The Couple Photo */}
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-white p-2">
            <img
              src={imageSource}
              alt={challenge.name}
              className="h-full w-full object-contain filter contrast-105 pointer-events-none select-none"
              draggable={false}
              loading="eager"
            />
        </div>

        {/* STATIC SHROUD: Solid Cover preventing any photo flash before foil is ready */}
        {!isRevealed && !isFoilReady && (
          <div
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-4 border border-white/10 ${
              isGolden
                ? "bg-gradient-to-br from-[#E8C77D] via-[#FFF9EB] to-[#9A783E]"
                : "bg-gradient-to-br from-[#35132D] via-[#461426] to-[#130B20]"
            }`}
          >
            <span className="text-3xl mb-2">{isGolden ? "✨" : "❤️"}</span>
            <span className="text-xs font-sans uppercase tracking-widest text-[#F4EDE1] font-bold">
              {isGolden ? "GOLDEN MYSTERY VOUCHER" : "SCRATCH TO REVEAL PHOTO"}
            </span>
            <span className="text-[10px] font-sans text-[#E8C77D] mt-1">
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
            onPointerLeave={handlePointerUp}
            onDragStart={(e) => e.preventDefault()}
            style={{ touchAction: "none" }}
            className="absolute inset-0 z-10 h-full w-full cursor-crosshair touch-none transition-opacity duration-300"
          />
        )}
      </div>

      {/* Scratch Progress Bar */}
      {!isRevealed ? (
        <div className="mt-3 flex items-center justify-between text-[10px] font-sans text-[#D5A1A9] px-1">
          <div className="flex items-center gap-2">
            <span>Scratch to reveal:</span>
            <div className="h-1.5 w-24 bg-[#0B0410] rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#39DDE0] transition-all duration-150"
                style={{ width: `${Math.min(100, scratchPercent)}%` }}
              />
            </div>
            <span className="font-mono text-[#39DDE0] font-bold">{scratchPercent}%</span>
          </div>
          <button
            type="button"
            onClick={handleInstantReveal}
            className="text-[#E8C77D] hover:underline uppercase text-[9px] tracking-wider font-bold cursor-pointer"
          >
            Quick Reveal ✦
          </button>
        </div>
      ) : (
        <div className="mt-3 text-center text-[10px] font-sans uppercase tracking-widest text-[#E8C77D] flex items-center justify-center gap-1.5 font-bold">
          <Sparkles className="h-3.5 w-3.5 text-[#39DDE0] animate-spin" />
          <span>Card Fully Revealed! Choose Your Action Below:</span>
        </div>
      )}

      {/* Challenge Title & Detailed Description Inscribed Below */}
      <div className="mt-3 space-y-1.5 text-left bg-[#0B0410]/80 p-3.5 sm:p-4 rounded-2xl border border-white/10 shadow-inner">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-sans tracking-[0.2em] uppercase text-[#E8C77D] font-bold">
            {isGolden ? "✦ EXCLUSIVE GOLDEN REWARD" : "CHALLENGE CARD"}
          </span>
          {(challenge.timerSeconds || challenge.suggestedDurationSeconds) && (
            <span className="text-[10px] font-mono text-[#39DDE0] flex items-center gap-1">
              <TimerIcon className="h-3 w-3" />
              <span>{Math.floor((challenge.timerSeconds || challenge.suggestedDurationSeconds || 300) / 60)}m Quest</span>
            </span>
          )}
        </div>

        <h4 className="font-serif text-xl sm:text-2xl text-[#F4EDE1] font-bold leading-tight">
          {challenge.name}
        </h4>

        <p className="font-sans text-xs sm:text-sm text-[#D5A1A9] leading-relaxed pt-0.5">
          {challenge.description}
        </p>

        {challenge.romanticGoal && (
          <div className="mt-2 pt-2 border-t border-white/10 flex items-start gap-1.5 text-xs text-[#E8C77D] font-sans italic">
            <Heart className="h-3.5 w-3.5 text-[#FF65A6] shrink-0 mt-0.5" />
            <span>Goal: {challenge.romanticGoal}</span>
          </div>
        )}
      </div>

      {/* ACTION BUTTONS (LOCKED UNTIL SCRATCHED) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleAcceptChallenge}
          disabled={isAccepted || !isRevealed}
          className={`w-full inline-flex min-h-[42px] items-center justify-center gap-2 rounded-2xl text-xs font-sans uppercase tracking-wider font-bold transition-all shadow-lg ${
            isAccepted
              ? "bg-emerald-950 text-emerald-300 border border-emerald-500/50"
              : isRevealed
              ? "border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#39DDE0] text-[#130B20] hover:scale-105 active:scale-95 cursor-pointer"
              : "border border-white/15 bg-white/5 text-white/40 cursor-not-allowed opacity-60"
          }`}
          title={isRevealed ? "Accept challenge" : "Scratch to unlock first"}
        >
          {isAccepted ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Challenge Accepted! (+{challenge.rewardPoints} pts)</span>
            </>
          ) : isRevealed ? (
            <>
              <Check className="h-4 w-4 text-[#130B20]" />
              <span>Accept Challenge (+{challenge.rewardPoints} pts)</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Scratch to Unlock (+{challenge.rewardPoints} pts)</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onTryAnother}
          className="w-full inline-flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-sans uppercase tracking-wider text-[#D5A1A9] hover:text-white hover:bg-white/10 hover:border-white/30 transition-all cursor-pointer font-medium"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Try Another Card</span>
        </button>
      </div>
    </div>
  );
}
