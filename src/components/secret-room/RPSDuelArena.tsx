"use client";

import React, { useState, useEffect } from "react";
import {
  Trophy,
  RotateCcw,
  Sparkles,
  Lock,
  CheckCircle2,
  Send,
  HelpCircle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Flame,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  Participant,
  RPSMove,
  RPSState,
  WinnerCommand,
} from "@/types/secretRoom";
import { romanticAudio } from "@/lib/audio";

interface RPSDuelArenaProps {
  currentParticipant: Participant;
  rpsState: RPSState;
  onSendMove: (move: RPSMove) => void;
  onRematch: () => void;
  onSendWinnerCommand: (command: Omit<WinnerCommand, "id" | "timestamp" | "status">) => void;
  onCommandAction: (
    commandId: string,
    action: "accept" | "skip" | "suggest_another" | "complete",
    counterSuggestion?: string
  ) => void;
  onNextRound?: () => void;
}

const GESTURE_DATA: Record<
  RPSMove,
  { name: string; emoji: string; beats: string; description: string; gradient: string }
> = {
  rock: {
    name: "Rock",
    emoji: "✊",
    beats: "Scissors",
    description: "Solid as eternity, crushes Scissors",
    gradient: "from-[#875BFF] via-[#4D2DB7] to-[#130B20]",
  },
  paper: {
    name: "Paper",
    emoji: "✋",
    beats: "Rock",
    description: "Soft as a letter, wraps Rock",
    gradient: "from-[#39DDE0] via-[#1B7E80] to-[#130B20]",
  },
  scissors: {
    name: "Scissors",
    emoji: "✌️",
    beats: "Paper",
    description: "Sharp as wit, cuts Paper",
    gradient: "from-[#FF65A6] via-[#A82F63] to-[#130B20]",
  },
};

const COMMAND_PRESETS = [
  "Send a 15-second sweet voice note telling me what you love most about today ✨",
  "Give me 3 sweet nose boops when we are together 🐧",
  "Whisper your favorite secret nickname for me ❤️",
  "Sing one tender line of our favorite song 🎶",
  "Take a cute selfie with a pout right now and send it in chat 📸",
  "Grant me one warm unbroken cuddle whenever I ask tonight 🧸",
];

export default function RPSDuelArena({
  currentParticipant,
  rpsState,
  onSendMove,
  onRematch,
  onSendWinnerCommand,
  onCommandAction,
  onNextRound,
}: RPSDuelArenaProps) {
  const opponent: Participant = currentParticipant === "Tanvir" ? "Subhana" : "Tanvir";

  const [countdownLeft, setCountdownLeft] = useState<number | null>(null);
  const [selectedMove, setSelectedMove] = useState<RPSMove | null>(null);
  const [customCommandText, setCustomCommandText] = useState("");
  const [counterText, setCounterText] = useState("");
  const [showSuggestInput, setShowSuggestInput] = useState(false);
  const clockSkewRef = React.useRef<number>(0);

  // Sync clock offset whenever server timestamp is received
  useEffect(() => {
    if (rpsState.serverTime) {
      clockSkewRef.current = rpsState.serverTime - Date.now();
    }
  }, [rpsState.serverTime]);

  const myMoveSubmitted = rpsState.movesSubmitted[currentParticipant];
  const opponentMoveSubmitted = rpsState.movesSubmitted[opponent];
  const myActualMove = rpsState.moves[currentParticipant];

  // Filter history to current match only
  const currentMatchRounds = rpsState.roundsHistory.filter(
    (r) => !r.matchId || r.matchId === rpsState.matchId
  );
  const latestRound = currentMatchRounds[0] || null;

  // Handle Synchronized Countdown Timer with server clock sync
  useEffect(() => {
    if (rpsState.status === "countdown" && rpsState.revealTime) {
      const updateTimer = () => {
        const clientNow = Date.now();
        const adjustedNow = clientNow + clockSkewRef.current;
        const diffMs = rpsState.revealTime! - adjustedNow;
        const secondsRemaining = Math.max(0, Math.ceil(diffMs / 1000));
        setCountdownLeft(secondsRemaining);

        if (secondsRemaining <= 0) {
          if (romanticAudio) romanticAudio.playWhisperChime();
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 200);
      return () => clearInterval(interval);
    } else {
      setCountdownLeft(null);
    }
  }, [rpsState.status, rpsState.revealTime]);

  // Audio & Confetti on Reveal
  useEffect(() => {
    if (rpsState.status === "revealed" && latestRound) {
      if (latestRound.winner === currentParticipant) {
        if (romanticAudio) romanticAudio.playUnlockChime();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#39DDE0", "#FF65A6", "#875BFF", "#E8C77D"],
        });
      } else if (latestRound.winner === "draw") {
        if (romanticAudio) romanticAudio.playButtonFeedback();
      } else {
        if (romanticAudio) romanticAudio.playWhisperChime();
      }
    }
  }, [rpsState.status, latestRound, currentParticipant]);

  // Handle move selection
  const handleSelectMove = (move: RPSMove) => {
    if (myMoveSubmitted || rpsState.status !== "idle") return;
    setSelectedMove(move);
    onSendMove(move);
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  // Next round transition
  const handleNextRound = () => {
    setSelectedMove(null);
    if (onNextRound) {
      onNextRound();
    } else {
      onRematch();
    }
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  // Reset match
  const handleRematch = () => {
    setSelectedMove(null);
    onRematch();
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  // Send winner command
  const handleSendCustomCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCommandText.trim() || !latestRound) return;
    onSendWinnerCommand({
      roundNumber: latestRound.roundNumber,
      from: currentParticipant,
      to: opponent,
      text: customCommandText.trim(),
    });
    setCustomCommandText("");
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  const handleSendPresetCommand = (preset: string) => {
    if (!latestRound) return;
    onSendWinnerCommand({
      roundNumber: latestRound.roundNumber,
      from: currentParticipant,
      to: opponent,
      text: preset,
    });
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  const isWinnerOfRound = latestRound && latestRound.winner === currentParticipant;
  const activeWinnerCommand = latestRound?.winnerCommand;

  return (
    <div className="space-y-6 w-full select-none animate-fade-in max-w-4xl mx-auto">
      {/* =========================================================================
          SCOREBOARD & DUEL STATUS HEADER
          ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#1A0B2E]/90 via-[#140824]/90 to-[#0D0418]/90 p-5 sm:p-6 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#39DDE0]/50 bg-[#39DDE0]/10 text-2xl shadow-[0_0_20px_rgba(57,221,224,0.3)]">
              ⚔️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F4EDE1]">
                  RPS Arena Duel
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-[#E8C77D]">
                  Best of {rpsState.bestOf}
                </span>
              </div>
              <p className="text-xs text-[#D5A1A9] font-sans">
                Round {rpsState.currentRound} · Synchronized Private Duel
              </p>
            </div>
          </div>

          {/* Scores Display */}
          <div className="flex items-center gap-4 bg-[#0B0410]/80 border border-white/10 px-5 py-2 rounded-2xl shadow-inner">
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-wider text-[#39DDE0] block font-sans font-semibold">
                Tanvir
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                {rpsState.scores.Tanvir}
              </span>
            </div>
            <span className="text-xs font-serif text-[#E8C77D] italic">vs</span>
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-wider text-[#FF65A6] block font-sans font-semibold">
                Subhana
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                {rpsState.scores.Subhana}
              </span>
            </div>
          </div>

          {/* Rematch Button */}
          {(rpsState.status === "match_finished" || rpsState.roundsHistory.length > 0) && (
            <button
              type="button"
              onClick={handleRematch}
              className="flex items-center gap-1.5 border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF]/30 to-[#35132D] px-4 py-2 rounded-full text-xs font-sans uppercase tracking-wider text-[#E8C77D] hover:border-[#E8C77D] hover:brightness-125 transition-all shadow-md active:scale-95 cursor-pointer font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Match</span>
            </button>
          )}
        </div>
      </div>

      {/* MATCH FINISHED BANNER */}
      {rpsState.status === "match_finished" && latestRound && (
        <div className="relative rounded-3xl border border-[#E8C77D]/60 bg-gradient-to-br from-[#35132D] via-[#1A0B28] to-[#12071A] p-6 sm:p-8 text-center shadow-[0_0_50px_rgba(232,199,125,0.35)] animate-fade-in">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl border border-[#E8C77D] bg-[#E8C77D]/10 text-3xl mb-3 shadow-[0_0_30px_rgba(232,199,125,0.5)]">
            👑
          </div>
          <span className="text-xs uppercase tracking-[0.3em] text-[#E8C77D] font-bold block mb-1">
            MATCH CHAMPION CROWNED
          </span>
          <h3 className="font-serif text-3xl sm:text-4xl text-[#F4EDE1] font-bold">
            {latestRound.winner} Won the Best-of-{rpsState.bestOf} Match!
          </h3>
          <p className="font-sans text-sm text-[#39DDE0] mt-1 font-medium">
            +150 Bonus Victory Points awarded to {latestRound.winner}!
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={handleRematch}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] to-[#FF65A6] px-6 py-2.5 text-xs font-sans uppercase tracking-[0.2em] text-[#130B20] font-bold shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#130B20]" />
              <span>Start Rematch Duel</span>
            </button>
          </div>
        </div>
      )}

      {/* STATUS OVERLAY: SYNCHRONIZED COUNTDOWN */}
      {rpsState.status === "countdown" && countdownLeft !== null && (
        <div className="relative rounded-3xl border border-[#39DDE0]/60 bg-[#12071A]/95 p-8 text-center shadow-[0_0_50px_rgba(57,221,224,0.35)] animate-fade-in backdrop-blur-2xl">
          <span className="text-xs uppercase tracking-[0.3em] text-[#39DDE0] font-bold block mb-2 font-sans">
            SYNCHRONIZED DUEL REVEAL
          </span>
          <div className="font-serif text-7xl sm:text-8xl font-black text-[#E8C77D] filter drop-shadow-[0_0_25px_rgba(232,199,125,0.7)] animate-bounce">
            {countdownLeft > 0 ? countdownLeft : "💥 SHOW!"}
          </div>
          <p className="font-sans text-xs sm:text-sm text-[#F4EDE1] mt-3">
            Both warriors have submitted their moves! Revealing destiny...
          </p>
        </div>
      )}

      {/* ROUND REVEAL SHOWDOWN DISPLAY */}
      {rpsState.status === "revealed" && latestRound && (
        <div className="relative rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#1E0D2B]/95 via-[#130B20]/95 to-[#0D0516]/95 p-6 sm:p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-fade-in backdrop-blur-xl">
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#E8C77D] font-bold block mb-2 font-sans">
            ROUND {latestRound.roundNumber} RESULT
          </span>

          {/* 3D Faceoff Cards */}
          <div className="flex items-center justify-center gap-6 sm:gap-14 my-4">
            {/* Tanvir Move Card */}
            <div className="flex flex-col items-center">
              <span className="text-xs uppercase tracking-wider text-[#39DDE0] font-sans font-semibold mb-2">
                Tanvir
              </span>
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl border border-[#39DDE0]/50 bg-gradient-to-br from-[#122B33] to-[#0B0410] flex items-center justify-center text-4xl sm:text-5xl shadow-[0_0_25px_rgba(57,221,224,0.25)]">
                {latestRound.moves.Tanvir ? GESTURE_DATA[latestRound.moves.Tanvir].emoji : "❓"}
              </div>
              <span className="text-xs font-sans text-[#F4EDE1] mt-2 capitalize font-semibold">
                {latestRound.moves.Tanvir}
              </span>
            </div>

            <div className="font-serif text-3xl font-light text-[#875BFF]">VS</div>

            {/* Subhana Move Card */}
            <div className="flex flex-col items-center">
              <span className="text-xs uppercase tracking-wider text-[#FF65A6] font-sans font-semibold mb-2">
                Subhana
              </span>
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl border border-[#FF65A6]/50 bg-gradient-to-br from-[#2E0E25] to-[#0B0410] flex items-center justify-center text-4xl sm:text-5xl shadow-[0_0_25px_rgba(255,101,166,0.25)]">
                {latestRound.moves.Subhana ? GESTURE_DATA[latestRound.moves.Subhana].emoji : "❓"}
              </div>
              <span className="text-xs font-sans text-[#F4EDE1] mt-2 capitalize font-semibold">
                {latestRound.moves.Subhana}
              </span>
            </div>
          </div>

          {/* Round Outcome Title */}
          <div className="mt-4 space-y-1">
            {latestRound.winner === "draw" ? (
              <h3 className="font-serif text-2xl sm:text-3xl text-[#E8C77D] font-bold">
                It&apos;s a Stalemate Draw!
              </h3>
            ) : latestRound.winner === currentParticipant ? (
              <h3 className="font-serif text-2xl sm:text-3xl text-[#39DDE0] font-bold">
                Victory! You Won Round {latestRound.roundNumber}! 🎉
              </h3>
            ) : (
              <h3 className="font-serif text-2xl sm:text-3xl text-[#FF65A6] font-bold">
                {latestRound.winner} Takes Round {latestRound.roundNumber}!
              </h3>
            )}
            <p className="text-xs font-sans text-[#D5A1A9]">
              {latestRound.winner !== "draw"
                ? `+50 Points awarded to ${latestRound.winner}`
                : "No points awarded for identical moves."}
            </p>
          </div>

          {/* NEXT ROUND ACTION BUTTON */}
          <div className="mt-5 pt-3 border-t border-white/10 flex flex-col items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleNextRound}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#39DDE0]/60 bg-gradient-to-r from-[#113138] via-[#1B434A] to-[#113138] hover:border-[#39DDE0] hover:shadow-[0_0_25px_rgba(57,221,224,0.35)] px-7 py-2.5 text-xs font-sans uppercase tracking-[0.2em] text-[#39DDE0] hover:text-white transition-all shadow-md active:scale-95 cursor-pointer font-bold animate-pulse"
            >
              <span>Start Round {rpsState.currentRound + 1}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {isWinnerOfRound && !activeWinnerCommand && (
              <span className="text-[11px] font-sans italic text-[#E8C77D]">
                ✨ Compose your victory command below, or start Round {rpsState.currentRound + 1} and send it anytime!
              </span>
            )}
          </div>
        </div>
      )}

      {/* 3D GESTURE SELECTION BOARD */}
      {rpsState.status !== "match_finished" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold">
              CHOOSE YOUR GESTURE · ROUND {rpsState.currentRound}
            </span>
            <div className="flex items-center gap-2 text-xs">
              {rpsState.status === "revealed" ? (
                <span className="flex items-center gap-1.5 text-[#39DDE0] font-sans font-semibold">
                  <span>Round {latestRound?.roundNumber || rpsState.currentRound} Complete</span>
                </span>
              ) : myMoveSubmitted ? (
                <span className="flex items-center gap-1 text-[#39DDE0] font-sans">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Move Locked 🔒</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[#E8C77D] font-sans animate-pulse">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Choose move below</span>
                </span>
              )}

              <span className="text-white/30">|</span>

              {opponentMoveSubmitted ? (
                <span className="flex items-center gap-1 text-[#FF65A6] font-sans">
                  <Lock className="h-3.5 w-3.5" />
                  <span>{opponent} is Ready</span>
                </span>
              ) : (
                <span className="text-white/50 text-[11px] font-sans">
                  {opponent} is thinking...
                </span>
              )}
            </div>
          </div>

          {/* The 3 Move Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
            {(["rock", "paper", "scissors"] as RPSMove[]).map((move) => {
              const data = GESTURE_DATA[move];
              const isSelected = selectedMove === move || (myActualMove === move && myMoveSubmitted);
              const disabled =
                myMoveSubmitted ||
                rpsState.status === "countdown" ||
                rpsState.status === "revealed";

              return (
                <button
                  type="button"
                  key={move}
                  onClick={() => handleSelectMove(move)}
                  disabled={disabled}
                  className={`relative group rounded-3xl p-5 sm:p-6 text-left transition-all duration-300 border min-h-[190px] h-full flex flex-col justify-between ${
                    isSelected
                      ? "border-[#39DDE0] bg-gradient-to-b from-[#122B33] via-[#0E1D24] to-[#0B0410] shadow-[0_0_30px_rgba(57,221,224,0.35)] scale-[1.02]"
                      : "border-white/[0.08] bg-gradient-to-b from-[#1C0E28] via-[#140A1E] to-[#0A0310] hover:border-[#875BFF]/50 hover:shadow-[0_10px_30px_rgba(135,91,255,0.2)]"
                  } ${disabled ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-4xl filter drop-shadow group-hover:scale-110 transition-transform">
                        {data.emoji}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] bg-[#39DDE0] text-[#130B20] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Selected
                        </span>
                      )}
                    </div>

                    <h4 className="font-serif text-2xl text-[#F4EDE1] font-bold capitalize">
                      {data.name}
                    </h4>
                    <p className="text-xs font-sans text-[#D5A1A9] mt-1 leading-snug">
                      {data.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs text-[#E8C77D] font-sans">
                    <span>Beats {data.beats}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#875BFF] group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WINNER COMMAND SYSTEM SECTION */}
      {latestRound && latestRound.winner !== "draw" && (
        <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#2E0E25]/90 via-[#1A0B20]/90 to-[#0B0410]/95 p-5 sm:p-6 shadow-[0_15px_40px_rgba(0,0,0,0.8)] space-y-4 animate-fade-in backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FF65A6]" />
              <span className="text-xs uppercase tracking-[0.2em] text-[#FF65A6] font-bold font-sans">
                PLAYFUL WINNER COMMAND SYSTEM
              </span>
            </div>
            <span className="text-[11px] text-[#E8C77D] font-sans italic">
              Round {latestRound.roundNumber} Victory · Voluntary &amp; Sweet
            </span>
          </div>

          {/* Persistent notification if Round 2 is running while Winner Command is open */}
          {rpsState.currentRound > latestRound.roundNumber && (
            <div className="text-xs font-sans text-[#E8C77D] bg-[#E8C77D]/10 border border-[#E8C77D]/30 px-3.5 py-2 rounded-2xl flex items-center justify-between">
              <span>
                👑 {latestRound.winner} won Round {latestRound.roundNumber}! This victory quest remains open while Round {rpsState.currentRound} continues.
              </span>
            </div>
          )}

          {/* Active Command Display */}
          {activeWinnerCommand ? (
            <div className="p-4 rounded-2xl border border-white/10 bg-[#0B0410]/90 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E8C77D] font-sans">
                  Command from <strong className="text-[#F4EDE1]">{activeWinnerCommand.from}</strong> to{" "}
                  <strong className="text-[#F4EDE1]">{activeWinnerCommand.to}</strong>:
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-sans uppercase font-bold ${
                    activeWinnerCommand.status === "completed"
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-500/50"
                      : activeWinnerCommand.status === "accepted"
                      ? "bg-blue-950 text-blue-300 border border-blue-500/50"
                      : activeWinnerCommand.status === "skipped"
                      ? "bg-white/10 text-white/50"
                      : "bg-[#FF65A6]/20 text-[#FF65A6] border border-[#FF65A6]/40 animate-pulse"
                  }`}
                >
                  {activeWinnerCommand.status.replace("_", " ")}
                </span>
              </div>

              <blockquote className="font-serif text-lg sm:text-xl text-[#F4EDE1] italic border-l-2 border-[#FF65A6] pl-3 py-1">
                &ldquo;{activeWinnerCommand.text}&rdquo;
              </blockquote>

              {activeWinnerCommand.counterSuggestion && (
                <div className="text-xs font-sans italic text-[#39DDE0] bg-[#39DDE0]/10 p-2.5 rounded-xl border border-[#39DDE0]/20">
                  Alternative suggestion proposed: &ldquo;{activeWinnerCommand.counterSuggestion}&rdquo;
                </div>
              )}

              {/* Opponent Action Controls */}
              {activeWinnerCommand.to === currentParticipant &&
                activeWinnerCommand.status === "pending" && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <p className="text-xs text-[#D5A1A9] font-sans">
                      Will you accept this voluntary playful quest?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onCommandAction(activeWinnerCommand.id, "accept")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-950/80 px-4 py-1.5 text-xs font-sans text-emerald-300 hover:bg-emerald-900 transition-colors shadow cursor-pointer font-medium"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Accept Challenge</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onCommandAction(activeWinnerCommand.id, "skip")}
                        className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-sans text-white/70 hover:text-white transition-colors cursor-pointer"
                      >
                        <span>Skip</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSuggestInput(!showSuggestInput)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#39DDE0]/40 bg-white/5 px-3.5 py-1.5 text-xs font-sans text-[#39DDE0] hover:bg-[#39DDE0]/10 transition-colors cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Suggest Another</span>
                      </button>
                    </div>

                    {showSuggestInput && (
                      <div className="flex gap-2 pt-2 animate-fade-in">
                        <input
                          type="text"
                          value={counterText}
                          onChange={(e) => setCounterText(e.target.value)}
                          placeholder="Suggest an alternative playful command..."
                          className="flex-1 rounded-full border border-[#39DDE0]/50 bg-[#0B0410] px-4 py-2 text-xs text-[#F4EDE1] focus:outline-none focus:border-[#39DDE0] font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (counterText.trim()) {
                              onCommandAction(
                                activeWinnerCommand.id,
                                "suggest_another",
                                counterText.trim()
                              );
                              setCounterText("");
                              setShowSuggestInput(false);
                            }
                          }}
                          className="rounded-full bg-[#39DDE0] text-[#130B20] px-4 py-1.5 text-xs font-bold hover:brightness-110 cursor-pointer font-sans"
                        >
                          Send
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* If Accepted, option to mark completed and earn 60 points! */}
              {activeWinnerCommand.to === currentParticipant &&
                activeWinnerCommand.status === "accepted" && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-[#E8C77D] font-sans italic">
                      Did you fulfill this challenge? Mark it completed to earn +60 Love Points!
                    </span>
                    <button
                      type="button"
                      onClick={() => onCommandAction(activeWinnerCommand.id, "complete")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] to-[#39DDE0] px-4 py-1.5 text-xs font-sans uppercase tracking-wider text-[#130B20] font-bold hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#130B20]" />
                      <span>Fulfill &amp; Claim +60 Pts</span>
                    </button>
                  </div>
                )}
            </div>
          ) : isWinnerOfRound ? (
            /* Winner command composer */
            <div className="space-y-3">
              <p className="text-xs font-sans text-[#F4EDE1]">
                As the victor of this round, you may issue a sweet or playful command to{" "}
                <strong className="text-[#FF65A6]">{opponent}</strong>:
              </p>

              {/* Quick Presets */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider text-[#E8C77D] font-sans block font-semibold">
                  Quick Presets:
                </span>
                <div className="flex flex-wrap gap-2">
                  {COMMAND_PRESETS.map((preset, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => handleSendPresetCommand(preset)}
                      className="text-left text-xs font-sans border border-white/10 bg-[#0B0410]/70 hover:border-[#FF65A6]/50 hover:bg-[#35132D]/50 text-[#D5A1A9] hover:text-[#F4EDE1] p-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Command Input */}
              <form onSubmit={handleSendCustomCommand} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customCommandText}
                  onChange={(e) => setCustomCommandText(e.target.value)}
                  placeholder="Or write your own voluntary sweet command..."
                  className="flex-1 rounded-full border border-white/15 bg-[#0B0410] px-4 py-2.5 text-xs text-[#F4EDE1] placeholder:text-white/30 focus:outline-none focus:border-[#FF65A6] font-sans"
                />
                <button
                  type="submit"
                  disabled={!customCommandText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF65A6]/60 bg-gradient-to-r from-[#FF65A6] to-[#875BFF] px-5 py-2 text-xs font-sans uppercase tracking-wider text-white shadow-md disabled:opacity-40 hover:brightness-110 active:scale-95 transition-all cursor-pointer font-bold"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          ) : (
            <p className="text-xs font-sans italic text-[#D5A1A9]">
              Waiting for {opponent} to issue a voluntary victory command...
            </p>
          )}
        </div>
      )}

      {/* ROUND HISTORY TABLE */}
      {rpsState.roundsHistory.length > 0 && (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0B0410]/80 p-5 space-y-3 backdrop-blur-xl">
          <div className="flex items-center justify-between text-xs text-[#E8C77D] font-sans border-b border-white/10 pb-2">
            <span className="uppercase tracking-widest font-sans text-[10px] font-bold">
              ROUND HISTORY
            </span>
            <span>{rpsState.roundsHistory.length} Total Rounds</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {rpsState.roundsHistory.map((r, i) => {
              const isCurrentMatch = !r.matchId || r.matchId === rpsState.matchId;
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between text-xs p-2.5 rounded-xl border transition-colors ${
                    isCurrentMatch
                      ? "bg-white/5 border-white/10 hover:border-white/20"
                      : "bg-black/30 border-white/5 opacity-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[#E8C77D] font-bold text-xs">
                      {isCurrentMatch ? `R${r.roundNumber}` : `Prev R${r.roundNumber}`}
                    </span>
                    <span className="text-[#39DDE0]">
                      Tanvir: {r.moves.Tanvir ? GESTURE_DATA[r.moves.Tanvir].emoji : "-"}
                    </span>
                    <span className="text-white/30">vs</span>
                    <span className="text-[#FF65A6]">
                      Subhana: {r.moves.Subhana ? GESTURE_DATA[r.moves.Subhana].emoji : "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-sans font-semibold text-xs ${
                        r.winner === "Tanvir"
                          ? "text-[#39DDE0]"
                          : r.winner === "Subhana"
                          ? "text-[#FF65A6]"
                          : "text-[#E8C77D]"
                      }`}
                    >
                      {r.winner === "draw" ? "Draw" : `${r.winner} Won`}
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      {new Date(r.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
