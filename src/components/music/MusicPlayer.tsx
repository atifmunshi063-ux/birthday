"use client";

import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Play, Pause, Music, Sparkles, Disc } from "lucide-react";
import { romanticAudio } from "@/lib/audio";
import { SITE_CONFIG } from "@/config/content";

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [visualizerBars, setVisualizerBars] = useState<number[]>([40, 60, 30, 80, 50, 70, 45, 65]);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setVisualizerBars([20, 20, 20, 20, 20, 20, 20, 20]);
      return;
    }

    const updateVisualizer = () => {
      if (romanticAudio) {
        const data = romanticAudio.getVisualizerData();
        const bars: number[] = [];
        const step = Math.floor(data.length / 8) || 1;
        for (let i = 0; i < 8; i++) {
          const val = data[i * step] || 0;
          bars.push(Math.max(20, Math.min(95, Math.round((val / 255) * 85 + 20))));
        }
        setVisualizerBars(bars);
      }
      animationRef.current = requestAnimationFrame(updateVisualizer);
    };

    animationRef.current = requestAnimationFrame(updateVisualizer);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  const handleTogglePlay = async () => {
    if (!romanticAudio) return;
    const nextState = romanticAudio.toggle(SITE_CONFIG.music.audioSrc);
    setIsPlaying(nextState);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
    romanticAudio?.setVolume(val);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      romanticAudio?.setVolume(volume || 0.5);
    } else {
      setIsMuted(true);
      romanticAudio?.setVolume(0);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-end justify-end">
      {/* Expanded Controls Panel */}
      {isExpanded && (
        <div
          role="region"
          aria-label="Romantic Music Controls"
          className="mr-2 sm:mr-3 flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-[#1f0612]/95 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 w-64 sm:w-72 max-w-[calc(100vw-5rem)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-rose-900/40 pb-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-[10px] sm:text-xs uppercase tracking-widest text-amber-300/80 font-medium font-serif">
                Love Soundtrack
              </span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-xs text-rose-300/60 hover:text-rose-100 transition-colors p-1"
              aria-label="Close music settings"
            >
              ✕
            </button>
          </div>

          {/* Animated Vinyl Record Graphic */}
          <div className="flex items-center gap-3.5 py-1">
            <div
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-black via-neutral-900 to-black p-1 shadow-lg border border-neutral-700 ${
                isPlaying ? "animate-spin-slow" : ""
              }`}
            >
              {/* Concentric Grooves */}
              <div className="h-full w-full rounded-full border border-neutral-800 flex items-center justify-center">
                <div className="h-10 w-10 rounded-full border border-neutral-700/60 flex items-center justify-center">
                  {/* Gold Center Label */}
                  <div className="h-5 w-5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 flex items-center justify-center shadow-inner">
                    <div className="h-1.5 w-1.5 rounded-full bg-black" />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden">
              <p className="text-xs sm:text-sm font-serif font-semibold text-rose-100 truncate">
                {SITE_CONFIG.music.trackTitle}
              </p>
              <p className="text-[11px] text-rose-300/70">{SITE_CONFIG.music.artist}</p>
            </div>
          </div>

          {/* Minimal Waveform Visualizer */}
          <div className="flex items-end justify-center gap-1.5 h-8 py-1 bg-black/40 rounded-lg px-3">
            {visualizerBars.map((height, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-gradient-to-t from-rose-600 via-rose-400 to-amber-300 transition-all duration-100"
                style={{ height: `${isPlaying ? height : 15}%` }}
              />
            ))}
          </div>

          {/* Volume slider */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={toggleMute}
              className="p-1 text-rose-300 hover:text-white transition-colors focus-visible:ring-1 focus-visible:ring-amber-300"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-rose-950 accent-amber-400"
              aria-label="Volume slider"
            />
          </div>

          <p className="text-[9px] sm:text-[10px] text-center text-rose-300/60 italic">
            Melodic acoustic harmony crafted for Subhana
          </p>
        </div>
      )}

      {/* Main floating pill button with rotating vinyl icon */}
      <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-amber-500/40 bg-gradient-to-r from-[#2c0817] via-[#3a0a1f] to-[#1f0511] p-1.5 shadow-[0_8px_30px_rgba(244,63,94,0.35)] backdrop-blur-xl">
        <button
          onClick={handleTogglePlay}
          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-gradient-to-tr from-rose-600 to-amber-400 text-white shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          aria-label={isPlaying ? "Pause music" : "Play romantic soundtrack"}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
          ) : (
            <Play className="h-4 w-4 sm:h-5 sm:w-5 ml-0.5" />
          )}
        </button>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1 text-xs font-serif text-rose-100 hover:text-amber-200 transition-colors focus-visible:outline-none"
          aria-label="Toggle music controller panel"
        >
          {/* Mini Rotating Vinyl */}
          <div
            className={`flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 border border-amber-400/60 text-amber-300 ${
              isPlaying ? "animate-spin-slow" : ""
            }`}
          >
            <div className="h-1 w-1 rounded-full bg-amber-400" />
          </div>

          <span className="hidden sm:inline-block max-w-[120px] truncate">
            {isPlaying ? "Playing Melody" : "Play Music"}
          </span>
          <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-ping" />
        </button>
      </div>
    </div>
  );
}
