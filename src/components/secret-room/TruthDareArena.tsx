"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Send,
  HelpCircle,
  Flame,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldCheck,
  Check,
  X,
  MessageCircle,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  Participant,
  TruthDareItem,
} from "@/types/secretRoom";
import { COUPLE_CHALLENGES } from "@/config/challenges";
import { romanticAudio } from "@/lib/audio";

interface TruthDareArenaProps {
  currentParticipant: Participant;
  currentChallenge: TruthDareItem | null;
  history: TruthDareItem[];
  onSubmitChallenge: (
    item: Omit<TruthDareItem, "id" | "timestamp" | "status" | "pointsAwarded">
  ) => void;
  onActionChallenge: (
    itemId: string,
    action: "accept" | "skip" | "answer" | "complete",
    response?: string
  ) => void;
}

export default function TruthDareArena({
  currentParticipant,
  currentChallenge,
  history,
  onSubmitChallenge,
  onActionChallenge,
}: TruthDareArenaProps) {
  const opponent: Participant = currentParticipant === "Tanvir" ? "Subhana" : "Tanvir";

  const [selectedType, setSelectedType] = useState<"truth" | "dare">("truth");
  const [questionText, setQuestionText] = useState("");
  const [responseText, setResponseText] = useState("");

  // Curated quick-picks filtered from COUPLE_CHALLENGES
  const quickPicks = COUPLE_CHALLENGES.filter((c) =>
    selectedType === "truth"
      ? c.type === "truth" || c.name.toLowerCase().includes("truth")
      : c.type === "dare" || c.name.toLowerCase().includes("dare")
  ).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    onSubmitChallenge({
      type: selectedType,
      sender: currentParticipant,
      receiver: opponent,
      questionOrChallenge: questionText.trim(),
    });

    setQuestionText("");
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  const handleSelectQuickPick = (promptText: string) => {
    setQuestionText(promptText);
  };

  const handleSendResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChallenge || !responseText.trim()) return;

    onActionChallenge(currentChallenge.id, "answer", responseText.trim());
    setResponseText("");

    if (romanticAudio) romanticAudio.playWhisperChime();
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#875BFF", "#FF65A6", "#39DDE0", "#E8C77D"],
    });
  };

  const isReceiverOfCurrent = currentChallenge && currentChallenge.receiver === currentParticipant;
  const isSenderOfCurrent = currentChallenge && currentChallenge.sender === currentParticipant;

  return (
    <div className="space-y-6 w-full select-none animate-fade-in max-w-4xl mx-auto">
      {/* =========================================================================
          TRUTH & DARE HERO HEADER
          ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#1A0B2E]/90 via-[#140824]/90 to-[#0D0418]/90 p-5 sm:p-6 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#FF65A6] font-bold">
                SANCTUARY OF SECRETS
              </span>
              <span className="text-[10px] bg-[#39DDE0]/15 border border-[#39DDE0]/30 text-[#39DDE0] px-2.5 py-0.5 rounded-full font-mono">
                Truth &amp; Dare
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#F4EDE1] font-bold mt-1">
              Heartfelt Truths &amp; Playful Dares
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-sans text-[#E8C77D] bg-[#0B0410]/80 px-4 py-2 rounded-2xl border border-white/10 shadow-inner">
            <ShieldCheck className="h-4 w-4 text-[#39DDE0]" />
            <span>Voluntary, Safe &amp; Sincere</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ACTIVE PENDING CHALLENGE STAGE
          ========================================================================= */}
      {currentChallenge && currentChallenge.status === "pending" && (
        <div className="rounded-3xl border border-[#FF65A6]/50 bg-gradient-to-br from-[#2E0E25] via-[#1A0B20] to-[#0B0410] p-6 sm:p-8 shadow-[0_0_50px_rgba(255,101,166,0.25)] animate-fade-in space-y-5 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-3">
              <div
                className={`h-11 w-11 rounded-2xl flex items-center justify-center border shadow-inner ${
                  currentChallenge.type === "truth"
                    ? "bg-[#39DDE0]/20 border-[#39DDE0]/50 text-[#39DDE0]"
                    : "bg-[#FF65A6]/20 border-[#FF65A6]/50 text-[#FF65A6]"
                }`}
              >
                {currentChallenge.type === "truth" ? (
                  <MessageCircle className="h-5 w-5" />
                ) : (
                  <Flame className="h-5 w-5" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold block">
                  {currentChallenge.type === "truth" ? "TRUTH QUESTION" : "PLAYFUL DARE"}
                </span>
                <span className="text-xs font-sans text-[#F4EDE1]">
                  Sent by <strong className="text-[#39DDE0]">{currentChallenge.sender}</strong> to{" "}
                  <strong className="text-[#FF65A6]">{currentChallenge.receiver}</strong>
                </span>
              </div>
            </div>

            <span className="text-xs bg-[#E8C77D]/15 text-[#E8C77D] border border-[#E8C77D]/40 px-3.5 py-1 rounded-full font-mono font-bold">
              +{currentChallenge.pointsAwarded} Pts Reward
            </span>
          </div>

          {/* Question / Challenge Inscription */}
          <blockquote className="font-serif text-2xl sm:text-3xl text-[#F4EDE1] italic leading-snug border-l-4 border-[#39DDE0] pl-4 sm:pl-6 py-2">
            &ldquo;{currentChallenge.questionOrChallenge}&rdquo;
          </blockquote>

          {/* Receiver Interactive Options */}
          {isReceiverOfCurrent ? (
            <div className="space-y-3 pt-2">
              <form onSubmit={handleSendResponse} className="space-y-3">
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder={
                    currentChallenge.type === "truth"
                      ? "Write your sincere romantic confession..."
                      : "Describe how you fulfilled this dare..."
                  }
                  rows={3}
                  className="w-full rounded-2xl border border-white/15 bg-[#0B0410]/80 p-4 text-xs sm:text-sm text-[#F4EDE1] placeholder:text-white/30 focus:border-[#39DDE0] focus:outline-none focus:ring-1 focus:ring-[#39DDE0]/40 font-sans transition-all"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onActionChallenge(currentChallenge.id, "skip")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-sans text-white/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Skip Challenge</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!responseText.trim()}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#39DDE0] px-6 py-2.5 text-xs font-sans uppercase tracking-wider text-[#130B20] font-bold shadow-lg disabled:opacity-40 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <Check className="h-4 w-4 text-[#130B20]" />
                    <span>Submit &amp; Claim +{currentChallenge.pointsAwarded} Pts</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 text-xs font-sans text-[#D5A1A9] flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-[#39DDE0] animate-spin" />
              <span>Waiting for {opponent} to respond or fulfill...</span>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          CREATE NEW CHALLENGE FORM
          ========================================================================= */}
      {(!currentChallenge || currentChallenge.status !== "pending") && (
        <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1C0E28]/95 via-[#140A1E]/95 to-[#0A0310]/95 p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold">
              SEND A NEW CHALLENGE TO {opponent.toUpperCase()}
            </span>

            {/* Type Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#0B0410] border border-white/10">
              <button
                type="button"
                onClick={() => setSelectedType("truth")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer ${
                  selectedType === "truth"
                    ? "bg-[#39DDE0] text-[#130B20] font-bold shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Truth</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedType("dare")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer ${
                  selectedType === "dare"
                    ? "bg-[#FF65A6] text-[#130B20] font-bold shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Dare</span>
              </button>
            </div>
          </div>

          {/* Quick Ideas Bar */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider text-white/50 font-sans block font-semibold">
              Romantic Prompts &amp; Inspiration:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickPicks.map((pick) => (
                <button
                  key={pick.id}
                  type="button"
                  onClick={() => handleSelectQuickPick(pick.description)}
                  className="text-left text-xs font-sans border border-white/10 bg-[#0B0410]/70 hover:border-[#875BFF]/50 hover:bg-[#35132D]/40 p-3 rounded-2xl text-[#D5A1A9] hover:text-[#F4EDE1] transition-all cursor-pointer"
                >
                  <strong className="text-[#E8C77D] block mb-0.5 text-xs">{pick.name}</strong>
                  <span className="line-clamp-2 text-[11px] leading-relaxed opacity-90">
                    {pick.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Writer Form */}
          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={
                selectedType === "truth"
                  ? "Write a sweet, curious or blush-inducing truth question..."
                  : "Write an adorable or adventurous dare..."
              }
              rows={3}
              className="w-full rounded-2xl border border-white/15 bg-[#0B0410] p-4 text-xs sm:text-sm text-[#F4EDE1] placeholder:text-white/30 focus:border-[#FF65A6] focus:outline-none focus:ring-1 focus:ring-[#FF65A6]/40 font-sans transition-all"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!questionText.trim()}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#39DDE0] px-6 py-2.5 text-xs font-sans uppercase tracking-widest text-[#130B20] font-bold shadow-lg disabled:opacity-40 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5 text-[#130B20]" />
                <span>Transmit to {opponent}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =========================================================================
          EVENT HISTORY MEMOIR
          ========================================================================= */}
      {history.length > 0 && (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0B0410]/80 p-5 sm:p-6 space-y-3 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-sans uppercase tracking-widest text-[#E8C77D] font-bold">
              TRUTH &amp; DARE MEMOIR
            </span>
            <span className="text-xs text-white/50 font-sans">{history.length} Events Recorded</span>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-[#875BFF]/30 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                      {item.type === "truth" ? (
                        <MessageCircle className="h-3.5 w-3.5 text-[#39DDE0]" />
                      ) : (
                        <Flame className="h-3.5 w-3.5 text-[#FF65A6]" />
                      )}
                    </span>
                    <span className="font-serif font-bold text-[#F4EDE1]">
                      {item.sender} asked {item.receiver}:
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-sans uppercase font-bold ${
                      item.status === "completed"
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-500/50"
                        : item.status === "skipped"
                        ? "bg-white/10 text-white/40"
                        : "bg-blue-950 text-blue-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="font-serif italic text-base text-[#F4EDE1]/90 pl-6">
                  &ldquo;{item.questionOrChallenge}&rdquo;
                </p>

                {item.response && (
                  <div className="pl-4 pt-1 text-xs text-[#39DDE0] font-sans border-l-2 border-[#39DDE0] ml-6 mt-1">
                    <strong className="text-[#E8C77D] block mb-0.5">{item.receiver}&apos;s Confession:</strong>
                    &ldquo;{item.response}&rdquo;
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
