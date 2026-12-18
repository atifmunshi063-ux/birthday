"use client";

import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Play, Pause, Sparkles } from "lucide-react";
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
    if (!romanticAudio) return;
    return romanticAudio.onEnded(() => {
      setIsPlaying(false);
    });
  }, []);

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
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2 sm:flex-row sm:items-end justify-end">
      {/* Expanded Controls Panel */}
      {isExpanded && (
        <div
          role="region"
          aria-label="Romantic Soundtrack Controls"
          className="sm:mr-1 flex flex-col gap-3 border border-[#C6A56A]/30 bg-[#15060E]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition-all duration-300 w-72 max-w-[calc(100vw-2rem)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#C6A56A]/20 pb-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A56A]" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#C6A56A] font-sans">
                ATELIER SOUNDTRACK
              </span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-xs text-[#D5A1A9]/60 hover:text-[#F4EDE1] transition-colors p-1"
              aria-label="Close music settings"
            >
              ✕
            </button>
          </div>

          {/* Animated Vinyl Record Graphic */}
          <div className="flex items-center gap-3.5 py-1">
            <div
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-black via-[#10090C] to-black p-1 shadow-lg border border-[#C6A56A]/40 ${
                isPlaying ? "animate-spin-slow" : ""
              }`}
            >
              {/* Concentric Grooves */}
              <div className="h-full w-full rounded-full border border-neutral-800 flex items-center justify-center">
                <div className="h-10 w-10 rounded-full border border-neutral-700/60 flex items-center justify-center">
                  {/* Gold Center Label */}
                  <div className="h-5 w-5 rounded-full bg-gradient-to-br from-[#E2C974] to-[#C6A56A] flex items-center justify-center shadow-inner">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#10090C]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden">
              <p className="text-xs sm:text-sm font-serif text-[#F4EDE1] truncate">
                {SITE_CONFIG.music.trackTitle}
              </p>
              <p className="text-[10px] text-[#D5A1A9]/70 font-sans tracking-wide">
                {SITE_CONFIG.music.artist}
              </p>
            </div>
          </div>

          {/* Minimal Waveform Visualizer */}
          <div className="flex items-end justify-center gap-1.5 h-8 py-1 bg-black/60 border border-[#C6A56A]/15 px-3">
            {visualizerBars.map((height, i) => (
              <span
                key={i}
                className="w-1.5 bg-gradient-to-t from-[#461426] via-[#C6A56A] to-[#F4EDE1] transition-all duration-100"
                style={{ height: `${isPlaying ? height : 15}%` }}
              />
            ))}
          </div>

          {/* Volume slider */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={toggleMute}
              className="p-1 text-[#D5A1A9] hover:text-[#F4EDE1] transition-colors focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-[#D5A1A9]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#C6A56A]" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="h-1 w-full cursor-pointer appearance-none bg-[#210912] accent-[#C6A56A]"
              aria-label="Volume slider"
            >
            </input>
          </div>

          <p className="text-[9px] text-center text-[#D5A1A9]/60 font-serif italic">
            &ldquo;A melody tuned to the quiet harmony of you.&rdquo;
          </p>
        </div>
      )}

      {/* Main floating luxury pill */}
      <div className="flex items-center gap-1.5 sm:gap-2 border border-[#C6A56A]/40 bg-[#15060E]/90 p-1.5 shadow-[0_10px_35px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <button
          onClick={handleTogglePlay}
          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center border border-[#C6A56A] bg-[#210912] text-[#F4EDE1] shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
          aria-label={isPlaying ? "Pause music" : "Play romantic soundtrack"}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 sm:h-5 sm:w-5 text-[#C6A56A]" />
          ) : (
            <Play className="h-4 w-4 sm:h-5 sm:w-5 ml-0.5 text-[#C6A56A]" />
          )}
        </button>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1 text-xs font-serif text-[#F4EDE1] hover:text-[#C6A56A] transition-colors focus-visible:outline-none"
          aria-label="Toggle music controller panel"
        >
          {/* Mini Rotating Vinyl */}
          <div
            className={`flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 border border-[#C6A56A]/60 text-[#C6A56A] ${
              isPlaying ? "animate-spin-slow" : ""
            }`}
          >
            <div className="h-1 w-1 rounded-full bg-[#C6A56A]" />
          </div>

          <span className="hidden sm:inline-block max-w-[120px] truncate tracking-wide">
            {isPlaying ? "Playing Melody" : "Play Soundtrack"}
          </span>
          <span className="flex h-1.5 w-1.5 rounded-full bg-[#C6A56A] animate-ping" />
        </button>
      </div>
    </div>
  );
}