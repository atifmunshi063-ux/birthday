"use client";

import React from "react";
import { Trophy, Award, Sparkles, Check, Heart } from "lucide-react";
import { PointsLedgerEntry } from "@/types/secretRoom";

interface Achievements3DProps {
  totals: {
    Tanvir: number;
    Subhana: number;
  };
  completedCount: {
    Tanvir: number;
    Subhana: number;
  };
  ledger: PointsLedgerEntry[];
}

interface Badge3DDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: "Gold" | "Platinum" | "Diamond" | "Mythic";
  requiredPoints?: number;
  requiredCompleted?: number;
}

const BADGES: Badge3DDefinition[] = [
  {
    id: "first-spark",
    title: "First Spark",
    description: "Conquered your first couple challenge together",
    icon: "✨",
    tier: "Gold",
    requiredCompleted: 1,
  },
  {
    id: "duel-master",
    title: "Duel Titan",
    description: "Earned over 150 points in RPS battles",
    icon: "⚔️",
    tier: "Platinum",
    requiredPoints: 150,
  },
  {
    id: "truth-whisperer",
    title: "Truth Whisperer",
    description: "Shared 3 sincere heartfelt confessions",
    icon: "💭",
    tier: "Gold",
    requiredCompleted: 3,
  },
  {
    id: "bold-adventurer",
    title: "Bold Adventurer",
    description: "Courageously fulfilled 3 romantic dares",
    icon: "🔥",
    tier: "Platinum",
    requiredCompleted: 3,
  },
  {
    id: "golden-devotion",
    title: "Golden Devotion",
    description: "Accumulated over 400 total Love Points",
    icon: "💎",
    tier: "Diamond",
    requiredPoints: 400,
  },
  {
    id: "eternal-soulmates",
    title: "Eternal Soulmates",
    description: "Reached the pinnacle of 800+ Love Points",
    icon: "👑",
    tier: "Mythic",
    requiredPoints: 800,
  },
  {
    id: "penguin-cuddle",
    title: "Penguin Harmony",
    description: "Completed 2 Antarctic Penguin Cuddle quests",
    icon: "🐧",
    tier: "Gold",
    requiredCompleted: 2,
  },
  {
    id: "command-royalty",
    title: "Command Royalty",
    description: "Fulfilled voluntary victory requests with devotion",
    icon: "🌟",
    tier: "Diamond",
    requiredPoints: 500,
  },
];

export default function Achievements3D({
  totals,
  completedCount,
  ledger,
}: Achievements3DProps) {
  const combinedPoints = totals.Tanvir + totals.Subhana;
  const combinedCompleted = completedCount.Tanvir + completedCount.Subhana;

  return (
    <div className="space-y-6 w-full select-none animate-fade-in max-w-4xl mx-auto">
      {/* =========================================================================
          3D STATS HERO CARDS
          ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Points */}
        <div className="rounded-3xl border border-[#E8C77D]/40 bg-gradient-to-br from-[#2E1022] via-[#1A0B1E] to-[#0B0410] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-center backdrop-blur-xl">
          <div className="flex justify-center mb-1.5">
            <Trophy className="h-6 w-6 text-[#E8C77D] animate-pulse" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#E8C77D] font-bold block font-sans">
            COMBINED LOVE VAULT
          </span>
          <span className="font-serif text-4xl sm:text-5xl font-bold text-[#F4EDE1] mt-1 block">
            {combinedPoints}
          </span>
          <p className="text-xs text-white/50 font-sans mt-1">
            <span className="text-[#39DDE0] font-medium">Tanvir: {totals.Tanvir}</span> ·{" "}
            <span className="text-[#FF65A6] font-medium">Subhana: {totals.Subhana}</span>
          </p>
        </div>

        {/* Quests Completed */}
        <div className="rounded-3xl border border-[#39DDE0]/40 bg-gradient-to-br from-[#122B33] via-[#0E1D24] to-[#0B0410] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-center backdrop-blur-xl">
          <div className="flex justify-center mb-1.5">
            <Award className="h-6 w-6 text-[#39DDE0] animate-pulse" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#39DDE0] font-bold block font-sans">
            CHALLENGES CONQUERED
          </span>
          <span className="font-serif text-4xl sm:text-5xl font-bold text-[#F4EDE1] mt-1 block">
            {combinedCompleted}
          </span>
          <p className="text-xs text-white/50 font-sans mt-1">
            Completed missions &amp; quests
          </p>
        </div>

        {/* Devotion Tier */}
        <div className="rounded-3xl border border-[#FF65A6]/40 bg-gradient-to-br from-[#2E0E25] via-[#1E0919] to-[#0B0410] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-center backdrop-blur-xl">
          <div className="flex justify-center mb-1.5">
            <Heart className="h-6 w-6 text-[#FF65A6] animate-pulse" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#FF65A6] font-bold block font-sans">
            COUPLE BOND TIER
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1] mt-2 block">
            {combinedPoints >= 800
              ? "Eternal Royalty 👑"
              : combinedPoints >= 400
              ? "Diamond Lovers 💎"
              : combinedPoints >= 200
              ? "Golden Partners ✨"
              : "Sweet Beginners ❤️"}
          </span>
          <p className="text-xs text-white/50 font-sans mt-1">
            Devotion Level {Math.floor(combinedPoints / 100) + 1}
          </p>
        </div>
      </div>

      {/* =========================================================================
          3D BADGES TROPHY CASE
          ========================================================================= */}
      <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1C0E28]/95 via-[#140A1E]/95 to-[#0A0310]/95 p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-4 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E8C77D]" />
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#E8C77D] font-bold">
              3D MULTIPLAYER TROPHY CASE
            </span>
          </div>
          <span className="text-xs text-white/50 font-mono">
            {
              BADGES.filter((b) => {
                if (b.requiredPoints && combinedPoints >= b.requiredPoints) return true;
                if (b.requiredCompleted && combinedCompleted >= b.requiredCompleted) return true;
                return false;
              }).length
            }{" "}
            / {BADGES.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            let isUnlocked = false;
            if (badge.requiredPoints && combinedPoints >= badge.requiredPoints) isUnlocked = true;
            if (badge.requiredCompleted && combinedCompleted >= badge.requiredCompleted)
              isUnlocked = true;

            return (
              <div
                key={badge.id}
                className={`relative rounded-2xl p-4 transition-all duration-300 border ${
                  isUnlocked
                    ? "border-[#E8C77D]/60 bg-gradient-to-b from-[#35132D] via-[#1E0D2C] to-[#130B20] shadow-[0_0_25px_rgba(232,199,125,0.2)] hover:scale-[1.02]"
                    : "border-white/5 bg-white/[0.03] opacity-40 grayscale"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl filter drop-shadow">
                    {badge.icon}
                  </span>
                  <span
                    className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                      isUnlocked
                        ? "bg-[#E8C77D]/15 text-[#E8C77D] border border-[#E8C77D]/40 font-bold"
                        : "bg-white/10 text-white/50"
                    }`}
                  >
                    {badge.tier}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-base font-bold text-[#F4EDE1]">
                    {badge.title}
                  </h4>
                  {isUnlocked && <Check className="h-4 w-4 text-[#39DDE0]" />}
                </div>

                <p className="text-xs font-sans text-white/70 mt-1 leading-snug">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          PERMANENT POINTS EVENT LEDGER
          ========================================================================= */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#0B0410]/80 p-5 sm:p-6 space-y-3 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-xs font-sans uppercase tracking-widest text-[#E8C77D] font-bold">
            PERMANENT POINTS TRANSACTION LEDGER
          </span>
          <span className="text-xs text-white/50 font-sans">{ledger.length} Transactions Logged</span>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {ledger.length === 0 ? (
            <p className="text-xs font-sans italic text-white/40 p-4 text-center">
              No points events recorded yet. Win an RPS duel or complete a challenge to earn points!
            </p>
          ) : (
            ledger.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-xs hover:border-white/15 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-sans font-bold ${
                      entry.participant === "Tanvir" ? "text-[#39DDE0]" : "text-[#FF65A6]"
                    }`}
                  >
                    {entry.participant}
                  </span>
                  <span className="text-white/80 font-sans">{entry.reason}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#E8C77D] font-bold">
                    +{entry.pointsAdded} pts
                  </span>
                  <span className="text-[10px] text-white/40 font-mono">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
