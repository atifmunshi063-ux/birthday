"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Lock, Unlock, Key, Sparkles, X, Trophy, Timer as TimerIcon, Disc, ChevronLeft, ArrowRight, Heart } from "lucide-react";
import confetti from "canvas-confetti";
import {
  COUPLE_CHALLENGES,
  CATEGORY_DEFINITIONS,
  ChallengeCategory,
  CoupleChallenge,
} from "@/config/challenges";
import ScratchCard from "./ScratchCard";
import MysteryWheel from "./MysteryWheel";
import ChallengeTimer from "./ChallengeTimer";
import ScoreBoard from "./ScoreBoard";
import { romanticAudio } from "@/lib/audio";

interface SecretRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SecretRoomModal({ isOpen, onClose }: SecretRoomModalProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Game state
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory | null>("romantic");
  const [currentChallenge, setCurrentChallenge] = useState<CoupleChallenge | null>(null);
  const [recentChallengeIds, setRecentChallengeIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // Sub-modal states
  const [showWheel, setShowWheel] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [showScoreBoard, setShowScoreBoard] = useState(false);

  // Load saved score on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedScore = localStorage.getItem("subhana_secret_room_score");
        const savedCompleted = localStorage.getItem("subhana_secret_room_completed");
        if (savedScore) setScore(parseInt(savedScore, 10) || 0);
        if (savedCompleted) {
          const parsed = JSON.parse(savedCompleted);
          if (Array.isArray(parsed)) {
            setCompletedIds(parsed);
            setCompletedCount(parsed.length);
          }
        }
      } catch {
        // localStorage fallback
      }
    }
  }, []);

  // Save score helper
  const saveScoreData = (newScore: number, newCompleted: string[]) => {
    setScore(newScore);
    setCompletedIds(newCompleted);
    setCompletedCount(newCompleted.length);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("subhana_secret_room_score", String(newScore));
        localStorage.setItem("subhana_secret_room_completed", JSON.stringify(newCompleted));
      } catch {
        // ignore
      }
    }
  };

  // Helper to pick a random photo from the 94 challenge photos
  const getRandomChallengeImage = (seedId: string) => {
    // 94 photos in /public/challenges/challenge-01.png to challenge-94.png
    // Generate a pseudo-random yet consistent or random index
    const randomNum = Math.floor(Math.random() * 94) + 1;
    const pad = String(randomNum).padStart(2, "0");
    return `/challenges/challenge-${pad}.png`;
  };

  // Anti-repetition Random Challenge Picker
  const pickRandomChallenge = useCallback(
    (category: ChallengeCategory) => {
      const categoryChallenges = COUPLE_CHALLENGES.filter((c) => c.category === category);
      if (categoryChallenges.length === 0) return;

      // Filter out recent challenge IDs if possible
      const available = categoryChallenges.filter(
        (c) => !recentChallengeIds.slice(-3).includes(c.id)
      );
      const pool = available.length > 0 ? available : categoryChallenges;
      const picked = pool[Math.floor(Math.random() * pool.length)];

      const finalChallenge: CoupleChallenge = {
        ...picked,
        imageUrl: picked.imageUrl || getRandomChallengeImage(picked.id),
      };

      setCurrentChallenge(finalChallenge);
      setRecentChallengeIds((prev) => [...prev.slice(-6), picked.id]);
    },
    [recentChallengeIds]
  );

  // Set default initial challenge when category changes
  useEffect(() => {
    if (selectedCategory && !currentChallenge) {
      pickRandomChallenge(selectedCategory);
    }
  }, [selectedCategory, currentChallenge, pickRandomChallenge]);

  // Handle Password Verification
  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/secret-room/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsUnlocked(true);
        if (romanticAudio) {
          romanticAudio.playUnlockChime();
        }
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#C6A56A", "#D5A1A9", "#E5C78A", "#461426"],
        });
        // Select initial challenge
        pickRandomChallenge("romantic");
      } else {
        setError(data.error || "Secret lock refused. Try 'forever1912'.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCategory = (category: ChallengeCategory) => {
    setSelectedCategory(category);
    pickRandomChallenge(category);
    setShowWheel(false);
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
  };

  const handleAcceptChallenge = (challenge: CoupleChallenge) => {
    const newScore = score + challenge.rewardPoints;
    const newCompleted = [...completedIds, challenge.id];
    saveScoreData(newScore, newCompleted);
  };

  const handleSkipChallenge = () => {
    if (selectedCategory) {
      pickRandomChallenge(selectedCategory);
    }
  };

  const handleTryAnother = () => {
    if (selectedCategory) {
      pickRandomChallenge(selectedCategory);
    }
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
  };

  const handleStartTimer = (seconds: number) => {
    setTimerSeconds(seconds);
    setShowTimer(true);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secret Couple Challenge Room"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/95 p-3 sm:p-6 backdrop-blur-3xl animate-fade-in"
    >
      {/* Outer Luxury Chassis */}
      <div className="relative w-full max-w-5xl my-auto min-h-[600px] border border-[#C6A56A]/40 bg-gradient-to-b from-[#18060F] via-[#10090C] to-[#0A0407] rounded-2xl shadow-[0_30px_100px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col justify-between">
        {/* Subtle Top Ambient Spotlight */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-2xl bg-[radial-gradient(ellipse_at_top,_rgba(198,165,106,0.18)_0%,_transparent_75%)]" />

        {/* TOP BAR / NAVIGATION */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#C6A56A]/20 bg-[#15060E]/90 px-4 py-3 sm:px-8 backdrop-blur-md">
          {/* Atelier Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C6A56A] bg-[#210912] text-[#C6A56A]">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="font-serif text-xs sm:text-sm tracking-wider text-[#F4EDE1] font-semibold">
                SECRET COUPLE ROOM
              </span>
              <span className="hidden sm:inline-block ml-2 text-[8px] font-sans uppercase tracking-[0.25em] text-[#C6A56A]">
                · TANVIR &amp; SUBHANA
              </span>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isUnlocked && (
              <>
                <button
                  onClick={() => setShowScoreBoard(true)}
                  className="flex items-center gap-1.5 border border-[#C6A56A]/40 bg-[#210912] px-3 py-1 rounded-full text-xs font-serif text-[#E5C78A] hover:border-[#C6A56A] transition-colors"
                  title="View Love Points & Achievements"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#C6A56A]" />
                  <span>{score} pts</span>
                </button>

                <button
                  onClick={() => setShowWheel(!showWheel)}
                  className="flex items-center gap-1 border border-[#C6A56A]/40 bg-[#210912] px-3 py-1 rounded-full text-xs font-serif text-[#D5A1A9] hover:text-white transition-colors"
                  title="Spin Mystery Wheel"
                >
                  <Disc className="h-3.5 w-3.5 text-[#C6A56A]" />
                  <span className="hidden sm:inline">Wheel</span>
                </button>

                <button
                  onClick={() => setShowTimer(!showTimer)}
                  className="flex items-center gap-1 border border-[#C6A56A]/40 bg-[#210912] px-3 py-1 rounded-full text-xs font-serif text-[#D5A1A9] hover:text-white transition-colors"
                  title="Toggle Challenge Timer"
                >
                  <TimerIcon className="h-3.5 w-3.5 text-[#C6A56A]" />
                  <span className="hidden sm:inline">Timer</span>
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="flex items-center gap-1 border border-[#C6A56A]/30 bg-[#10090C] px-3 py-1 rounded-full text-xs font-serif text-[#D5A1A9] hover:text-white hover:border-[#C6A56A] transition-colors"
            >
              <span>Exit</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* MAIN BODY: LOCKED GATE vs UNLOCKED GAME DASHBOARD */}
        <div className="relative z-10 flex-1 p-4 sm:p-8 flex flex-col justify-center">
          {!isUnlocked ? (
            /* --- STATE 1: CINEMATIC PASSWORD GATE --- */
            <div className="mx-auto max-w-md w-full text-center space-y-8 animate-fade-in py-6">
              {/* 3D Golden Lock Graphic */}
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C6A56A] bg-gradient-to-br from-[#461426] via-[#210912] to-[#10090C] shadow-[0_0_40px_rgba(198,165,106,0.3)]">
                <Lock className="h-10 w-10 text-[#C6A56A] animate-pulse" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-serif uppercase tracking-[0.3em] text-[#C6A56A]">
                  PRIVATE SANCTUARY
                </span>
                <h2 className="font-cormorant text-3xl sm:text-4xl text-[#F4EDE1]">
                  Unlock Our Secret Couple Room
                </h2>
                <p className="font-serif italic text-xs sm:text-sm text-[#D5A1A9] max-w-sm mx-auto">
                  A private collection of romantic challenges, sweet whispers, and playful dares crafted only for Tanvir &amp; Subhana.
                </p>
              </div>

              {/* Password Form */}
              <form onSubmit={handleVerifyPassword} className="space-y-4 max-w-xs mx-auto">
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secret key..."
                    autoFocus
                    className="w-full rounded-full border border-[#C6A56A]/50 bg-[#14050D] px-5 py-3 text-center text-sm font-sans tracking-widest text-[#F4EDE1] placeholder:text-[#D5A1A9]/40 focus:border-[#C6A56A] focus:outline-none focus:ring-1 focus:ring-[#C6A56A] shadow-inner"
                  />
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C6A56A]/60" />
                </div>

                {error && (
                  <p className="text-xs text-rose-300 font-serif italic animate-shake">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C6A56A] bg-gradient-to-r from-[#461426] via-[#2d0c18] to-[#210912] px-6 py-2.5 text-xs font-serif uppercase tracking-[0.2em] text-[#F4EDE1] shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  <Unlock className="h-3.5 w-3.5 text-[#C6A56A]" />
                  <span>{isLoading ? "Unlocking..." : "Enter Secret Room"}</span>
                </button>

                <p className="text-[10px] text-[#C6A56A]/70 font-sans tracking-wider pt-1">
                  HINT: forever1912 (or subhana1912)
                </p>
              </form>
            </div>
          ) : (
            /* --- STATE 2: UNLOCKED GAME DASHBOARD --- */
            <div className="space-y-8 animate-fade-in">
              {/* Dashboard Header */}
              <div className="text-center space-y-2">
                <span className="text-[10px] font-serif uppercase tracking-[0.3em] text-[#C6A56A]">
                  COUPLE CHALLENGE ARENA
                </span>
                <h2 className="font-cormorant text-3xl sm:text-5xl text-[#F4EDE1]">
                  Welcome to Our Secret Little World
                </h2>
                <p className="font-serif italic text-sm text-[#D5A1A9]">
                  Ready for a little surprise, Subhana? Select a category or spin the mystery wheel!
                </p>
              </div>

              {/* 5 CATEGORY SELECTOR CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-4xl mx-auto">
                {(
                  [
                    "romantic",
                    "blush",
                    "truth-dare",
                    "penguin",
                    "mystery",
                  ] as ChallengeCategory[]
                ).map((catKey) => {
                  const info = CATEGORY_DEFINITIONS[catKey];
                  const isSelected = selectedCategory === catKey && !showWheel;

                  return (
                    <button
                      key={catKey}
                      onClick={() => handleSelectCategory(catKey)}
                      className={`group p-3 sm:p-4 rounded-xl border text-center transition-all duration-300 flex flex-col items-center justify-between gap-2 ${
                        isSelected
                          ? "border-[#C6A56A] bg-[#2d0f1c] shadow-[0_0_20px_rgba(198,165,106,0.3)] scale-[1.02]"
                          : "border-[#C6A56A]/25 bg-[#16060F]/80 hover:border-[#C6A56A]/60 hover:bg-[#210912]"
                      }`}
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform">
                        {info.icon}
                      </span>
                      <div className="space-y-0.5">
                        <h4 className="font-serif text-xs sm:text-sm text-[#F4EDE1] font-semibold leading-tight">
                          {info.name.split(" ")[0]}
                        </h4>
                        <span className="text-[9px] font-sans uppercase tracking-wider text-[#D5A1A9]/80 line-clamp-1">
                          {catKey === "mystery" ? "Golden Voucher" : "Cards"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* SUB-PANEL: MYSTERY WHEEL vs SCRATCH CARD ARENA */}
              {showWheel ? (
                <div className="pt-2 animate-fade-in">
                  <MysteryWheel
                    onCategorySelected={(cat) => {
                      setSelectedCategory(cat);
                      pickRandomChallenge(cat);
                      setTimeout(() => setShowWheel(false), 2000);
                    }}
                  />
                  <div className="text-center pt-4">
                    <button
                      onClick={() => setShowWheel(false)}
                      className="text-xs text-[#D5A1A9] underline hover:text-white"
                    >
                      Back to Scratch Card
                    </button>
                  </div>
                </div>
              ) : currentChallenge ? (
                <div className="pt-2">
                  <ScratchCard
                    challenge={currentChallenge}
                    onAccept={handleAcceptChallenge}
                    onSkip={handleSkipChallenge}
                    onTryAnother={handleTryAnother}
                    onStartTimer={handleStartTimer}
                  />
                </div>
              ) : null}

              {/* POPUP / OVERLAY: Challenge Timer */}
              {showTimer && (
                <div className="pt-4 animate-fade-in">
                  <ChallengeTimer
                    initialSeconds={timerSeconds}
                    onClose={() => setShowTimer(false)}
                  />
                </div>
              )}

              {/* POPUP / OVERLAY: Score Board */}
              {showScoreBoard && (
                <div
                  role="dialog"
                  aria-modal="true"
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl animate-fade-in"
                >
                  <ScoreBoard
                    score={score}
                    completedCount={completedCount}
                    completedIds={completedIds}
                    onClose={() => setShowScoreBoard(false)}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* BOTTOM COLOPHON FOOTER */}
        <div className="relative z-10 border-t border-[#C6A56A]/15 bg-[#12050B]/80 px-6 py-3 text-center text-[10px] font-serif uppercase tracking-[0.25em] text-[#D5A1A9]/60 flex items-center justify-between">
          <span>PRIVATE COUPLE MINI-GAME</span>
          <span>DEVOTED TO SUBHANA · 19 DECEMBER 2026</span>
        </div>
      </div>
    </div>
  );
}
