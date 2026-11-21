"use client";

import React from "react";
import { Trophy, Award, Sparkles, Check, Heart } from "lucide-react";
import { ACHIEVEMENT_BADGES, AchievementBadge } from "@/config/challenges";

interface ScoreBoardProps {
  score: number;
  completedCount: number;
  completedIds: string[];
  onClose?: () => void;
}

export default function ScoreBoard({
  score,
  completedCount,
  completedIds,
  onClose,
}: ScoreBoardProps) {
  return (
    <div className="border border-[#C6A56A]/40 bg-[#15060E]/95 p-6 sm:p-8 rounded-xl shadow-2xl backdrop-blur-2xl space-y-6 max-w-2xl mx-auto text-center">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#C6A56A]" />
          <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#C6A56A]">
            COUPLE SCORE &amp; ACHIEVEMENTS
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-xs text-[#D5A1A9] hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {/* Top Stat Counters */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 border border-[#C6A56A]/30 bg-[#210912]/80 rounded-lg flex flex-col items-center">
          <span className="font-cormorant text-4xl sm:text-5xl text-[#E5C78A] font-light">
            {score}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#D5A1A9] font-sans mt-1">
            Total Love Points
          </span>
        </div>
        <div className="p-4 border border-[#C6A56A]/30 bg-[#210912]/80 rounded-lg flex flex-col items-center">
          <span className="font-cormorant text-4xl sm:text-5xl text-[#F4EDE1] font-light">
            {completedCount}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#D5A1A9] font-sans mt-1">
            Challenges Completed
          </span>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="space-y-3 text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#C6A56A]">
            ROMANCE TROPHY CASE
          </span>
          <span className="text-[9px] text-[#D5A1A9]/70 font-sans uppercase">
            6 MILESTONES
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACHIEVEMENT_BADGES.map((badge) => {
            let isUnlocked = false;
            if (badge.requiredPoints && score >= badge.requiredPoints) isUnlocked = true;
            if (badge.requiredCompleted && completedCount >= badge.requiredCompleted) isUnlocked = true;

            return (
              <div
                key={badge.id}
                className={`p-3.5 border rounded-lg transition-all flex items-start gap-3 ${
                  isUnlocked
                    ? "border-[#C6A56A] bg-[#2d0f1c]/90 shadow-md"
                    : "border-[#C6A56A]/15 bg-[#12050b]/60 opacity-50"
                }`}
              >
                <div className="text-2xl pt-0.5">{badge.icon}</div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif text-sm text-[#F4EDE1] font-semibold">
                      {badge.title}
                    </h4>
                    {isUnlocked && <Check className="h-3.5 w-3.5 text-[#C6A56A]" />}
                  </div>
                  <p className="text-[11px] font-sans text-[#D5A1A9]/80 leading-tight">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
