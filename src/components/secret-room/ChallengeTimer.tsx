"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, X, Bell } from "lucide-react";
import confetti from "canvas-confetti";
import { romanticAudio } from "@/lib/audio";

interface ChallengeTimerProps {
  initialSeconds?: number;
  onClose?: () => void;
}

export default function ChallengeTimer({
  initialSeconds = 30,
  onClose,
}: ChallengeTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    setTotalSeconds(initialSeconds);
    setRemainingSeconds(initialSeconds);
    setIsRunning(true);
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning) return;

    if (remainingSeconds <= 0) {
      setIsRunning(false);
      if (romanticAudio) {
        romanticAudio.playWhisperChime();
      }
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#C6A56A", "#D5A1A9", "#F4EDE1"],
      });
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, remainingSeconds]);

  const handleSelectPreset = (sec: number) => {
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
    setIsRunning(true);
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
  };

  const handleToggle = () => {
    setIsRunning((prev) => !prev);
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
  };

  const handleReset = () => {
    setRemainingSeconds(totalSeconds);
    setIsRunning(false);
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
  };

  const progress = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;

  return (
    <div className="border border-[#C6A56A]/40 bg-[#16060F]/95 p-4 sm:p-5 rounded-xl shadow-2xl backdrop-blur-xl space-y-4 max-w-sm mx-auto text-center">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-2">
        <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A] flex items-center gap-1.5">
          <Bell className="h-3 w-3" />
          CHALLENGE TIMER
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="text-xs text-[#D5A1A9] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Preset Selector */}
      <div className="flex justify-center gap-2">
        {[15, 30, 60].map((sec) => (
          <button
            key={sec}
            onClick={() => handleSelectPreset(sec)}
            className={`px-3 py-1 text-xs font-serif rounded-full border transition-all ${
              totalSeconds === sec
                ? "border-[#C6A56A] bg-[#461426] text-[#F4EDE1]"
                : "border-[#C6A56A]/30 bg-[#210912] text-[#D5A1A9] hover:border-[#C6A56A]"
            }`}
          >
            {sec}s
          </button>
        ))}
      </div>

      {/* Circular Progress & Time Display */}
      <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
        <svg className="h-full w-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="54"
            className="stroke-[#210912]"
            strokeWidth="6"
            fill="transparent"
          />
          <circle
            cx="64"
            cy="64"
            r="54"
            className="stroke-[#C6A56A] transition-all duration-300"
            strokeWidth="6"
            strokeDasharray={339.29}
            strokeDashoffset={339.29 - (339.29 * progress) / 100}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-cormorant text-4xl font-light text-[#E5C78A]">
            {remainingSeconds}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-[#D5A1A9]/70 font-sans -mt-1">
            SECONDS
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-3 pt-1">
        <button
          onClick={handleToggle}
          className="inline-flex items-center gap-1.5 border border-[#C6A56A] bg-[#210912] px-4 py-1.5 text-xs font-serif uppercase tracking-wider text-[#F4EDE1] hover:bg-[#461426] rounded-full transition-colors"
        >
          {isRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{isRunning ? "Pause" : "Start"}</span>
        </button>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 border border-[#C6A56A]/30 bg-[#10090C] px-3.5 py-1.5 text-xs font-serif text-[#D5A1A9] hover:text-white rounded-full transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
