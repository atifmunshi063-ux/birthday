"use client";

import React from "react";
import { Heart, GraduationCap, Compass, Sparkles, Calendar, Bookmark } from "lucide-react";
import { SITE_CONFIG, TimelineEvent } from "@/config/content";

export default function StoryTimeline() {
  const events = SITE_CONFIG.timeline;

  const renderIcon = (type: TimelineEvent["icon"]) => {
    switch (type) {
      case "school":
        return <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />;
      case "journey":
        return <Compass className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />;
      case "heart":
        return <Heart className="h-4 w-4 sm:h-5 sm:w-5 fill-rose-500 text-rose-500 animate-pulse" />;
      case "sparkles":
        return <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />;
      default:
        return <Bookmark className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />;
    }
  };

  return (
    <section
      id="story"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#19030e] via-[#260515] to-[#16020c] px-4 py-20 sm:py-28 text-white"
    >
      {/* Background glow */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-900/15 blur-[160px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/60 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg animate-fade-in">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-rose-200">
              Scrapbook of Memories
            </span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 px-2">
            Our Little Story ❤️
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-sans text-rose-200/80 px-2 leading-relaxed">
            Every step you took was quietly leading toward the day our paths converged into something beautiful.
          </p>
        </div>

        {/* Central Romantic Timeline Line */}
        <div className="relative">
          {/* Vertical Golden Vine with Animated Gradient */}
          <div className="absolute left-4 sm:left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-gradient-to-b from-rose-500/20 via-amber-400/80 to-rose-500/20 shadow-[0_0_10px_rgba(251,191,36,0.6)]" />

          {/* Timeline Cards */}
          <div className="space-y-8 sm:space-y-12">
            {events.map((item, idx) => {
              const isEven = idx % 2 === 0;
              const isMilestone = item.id === "relationship-start";

              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col sm:flex-row items-start ${
                    isEven ? "sm:flex-row-reverse" : ""
                  } gap-6 sm:gap-8`}
                >
                  {/* Timeline Node Marker with Golden Aura */}
                  <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 flex h-8 w-8 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-tr from-[#410925] to-[#1f0511] shadow-[0_0_20px_rgba(212,175,55,0.7)] z-20 transition-transform duration-300 hover:scale-125">
                    {renderIcon(item.icon)}
                  </div>

                  {/* Card Content */}
                  <div
                    className={`ml-10 sm:ml-0 w-[calc(100%-2.5rem)] sm:w-[calc(50%-2.5rem)] ${
                      isMilestone ? "scale-[1.01] sm:scale-[1.03]" : ""
                    }`}
                  >
                    <div
                      className={`group relative overflow-hidden rounded-3xl p-5 sm:p-7 shadow-xl backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 ${
                        isMilestone
                          ? "border-2 border-amber-400 bg-gradient-to-b from-[#460b29]/95 to-[#240414]/95 shadow-[0_15px_45px_rgba(212,175,55,0.35)] hover:border-amber-300 hover:shadow-[0_20px_55px_rgba(251,191,36,0.5)]"
                          : "border border-rose-900/60 bg-[#280718]/80 hover:border-rose-400/50"
                      }`}
                    >
                      {/* Wax Seal Badge for Landmark Milestone */}
                      {isMilestone && (
                        <div className="absolute top-3 sm:top-4 right-3 sm:right-4 flex items-center gap-1 sm:gap-1.5 rounded-full border border-amber-400/60 bg-rose-950/90 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-serif text-amber-200 shadow-md">
                          <Sparkles className="h-3 w-3 text-amber-300 animate-spin" />
                          <span>Our Eternal Milestone</span>
                        </div>
                      )}

                      {/* Top metadata */}
                      <div className="flex flex-wrap items-center gap-2 mb-2 sm:mb-3">
                        <span className="rounded-full bg-rose-950/80 border border-rose-800/40 px-2.5 sm:px-3 py-0.5 text-[11px] sm:text-xs font-serif font-medium text-amber-300">
                          {item.year}
                        </span>
                        <span className="text-[11px] sm:text-xs text-rose-300/60 font-sans tracking-wide">
                          • {item.tag}
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        className={`font-serif text-lg sm:text-2xl font-bold mb-2 sm:mb-3 ${
                          isMilestone
                            ? "text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-200 to-amber-100 drop-shadow-[0_0_10px_rgba(251,191,36,0.4)]"
                            : "text-rose-100"
                        }`}
                      >
                        {item.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm font-sans leading-relaxed text-rose-200/85 mb-3 sm:mb-4">
                        {item.description}
                      </p>

                      {/* Scrapbook Handwritten Quote */}
                      {item.quote && (
                        <div className="rounded-2xl border-l-2 border-amber-400 bg-black/40 p-3 sm:p-3.5 italic text-[11px] sm:text-xs font-serif text-amber-200/95 leading-relaxed">
                          &ldquo;{item.quote}&rdquo;
                        </div>
                      )}

                      {/* Stamped Date seal */}
                      {item.dateStr && (
                        <div className="mt-3 sm:mt-4 flex items-center justify-end gap-1.5 text-[11px] sm:text-xs text-rose-300/70 font-sans">
                          <Calendar className="h-3.5 w-3.5 text-amber-400" />
                          <span>{item.dateStr}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestone callout bar */}
        <div className="rounded-3xl border border-amber-500/50 bg-gradient-to-r from-[#32081d] via-[#480c29] to-[#250516] p-5 sm:p-7 text-center shadow-2xl">
          <p className="font-serif text-sm sm:text-xl text-amber-200 font-medium tracking-wide">
            &ldquo;{SITE_CONFIG.dates.relationshipMilestoneText}&rdquo;
          </p>
          <p className="mt-1.5 text-[11px] sm:text-xs text-rose-200/80 font-sans">
            Held in my heart forever and always • Tanvir ❤️ Subhana
          </p>
        </div>
      </div>
    </section>
  );
}
