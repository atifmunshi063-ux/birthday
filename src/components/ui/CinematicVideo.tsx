"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { Play, Pause, AlertCircle, Film } from "lucide-react";

export interface CinematicVideoProps {
  src: string;
  poster?: string;
  aspectRatio?: "16/9" | "4/3" | "1/1" | "21/9" | "auto";
  loop?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  className?: string;
  videoClassName?: string;
  overlayGradient?: boolean;
  vignette?: boolean;
  priority?: boolean;
  caption?: string;
  onEnded?: () => void;
  onPlay?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  borderTreatment?: "gold-hairline" | "none" | "editorial-plate";
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";
  pauseWhenOffscreen?: boolean;
  showControls?: boolean;
}

export default function CinematicVideo({
  src,
  poster,
  aspectRatio = "16/9",
  loop = true,
  autoPlay = true,
  muted = true,
  className = "",
  videoClassName = "",
  overlayGradient = true,
  vignette = true,
  priority = false,
  caption,
  onEnded,
  onPlay,
  onTimeUpdate,
  borderTreatment = "gold-hairline",
  rounded = "2xl",
  pauseWhenOffscreen = true,
  showControls = true,
}: CinematicVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isIntersecting, setIsIntersecting] = useState(false);

  // IntersectionObserver for pausing offscreen videos
  useEffect(() => {
    if (!pauseWhenOffscreen) return;
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsIntersecting(entry.isIntersecting);
          const video = videoRef.current;
          if (!video) return;

          if (entry.isIntersecting) {
            if (autoPlay && muted) {
              const promise = video.play();
              if (promise !== undefined) {
                promise
                  .then(() => setIsPlaying(true))
                  .catch(() => {
                    // Browser prevented autoplay
                    setIsPlaying(false);
                  });
              }
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [autoPlay, muted, pauseWhenOffscreen]);

  // Reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches && videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const aspectClass = {
    "16/9": "aspect-video",
    "4/3": "aspect-[4/3]",
    "1/1": "aspect-square",
    "21/9": "aspect-[21/9]",
    auto: "aspect-auto",
  }[aspectRatio];

  const borderClass = {
    "gold-hairline": "border border-[#C6A56A]/30 shadow-[0_15px_40px_rgba(0,0,0,0.7)]",
    "editorial-plate": "border-2 border-[#C6A56A]/60 p-2 bg-[#10090C] shadow-[0_20px_50px_rgba(198,165,106,0.15)]",
    none: "",
  }[borderTreatment];

  const roundedClass = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-3xl",
    full: "rounded-full",
  }[rounded];

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden bg-[#10090C] transition-all duration-500 ${aspectClass} ${borderClass} ${roundedClass} ${className}`}
    >
      {/* Poster Image while loading or on error */}
      {poster && (!isLoaded || hasError) && (
        <div className="absolute inset-0 z-0">
          <Image
            src={poster}
            alt={caption || "Cinematic video preview"}
            fill
            className="object-cover transition-opacity duration-700"
            priority={priority}
          />
        </div>
      )}

      {/* HTML5 Native Video */}
      {!hasError ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          loop={loop}
          muted={muted} // Always muted by default to preserve independent soundtrack
          playsInline
          autoPlay={autoPlay}
          preload={priority ? "auto" : "metadata"}
          onLoadedData={() => setIsLoaded(true)}
          onPlay={() => {
            setIsPlaying(true);
            onPlay?.();
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            onTimeUpdate?.(v.currentTime, v.duration || 0);
          }}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${videoClassName}`}
        />
      ) : (
        /* Error Fallback */
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#15060E] p-4 text-center text-[#F4EDE1]">
          <AlertCircle className="h-6 w-6 text-[#C6A56A]" />
          <p className="font-serif text-xs text-[#D5A1A9]">
            {caption || "Cinematic video memory"}
          </p>
        </div>
      )}

      {/* Luxury Vignette & Dark Overlays */}
      {vignette && (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(16,9,12,0.65)_100%)] z-10" />
      )}
      {overlayGradient && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10090C]/85 via-transparent to-[#10090C]/30 z-10" />
      )}

      {/* Discreet Play/Pause Overlay Button */}
      {showControls && (
        <div className="absolute bottom-3 right-3 z-20 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={handleTogglePlay}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6A56A]/50 bg-[#10090C]/80 text-[#F4EDE1] backdrop-blur-md transition-all hover:scale-105 hover:bg-[#210912] hover:border-[#C6A56A]"
            aria-label={isPlaying ? "Pause video" : "Play video"}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 text-[#C6A56A]" />
            ) : (
              <Play className="h-3.5 w-3.5 ml-0.5 fill-[#C6A56A] text-[#C6A56A]" />
            )}
          </button>
        </div>
      )}

      {/* Video Badge / Caption */}
      {caption && (
        <div
          className={`absolute bottom-3 left-3 z-20 flex min-w-0 items-center gap-1.5 rounded-full border border-[#C6A56A]/30 bg-[#10090C]/75 px-3 py-1 text-[10px] tracking-wider text-[#F4EDE1] backdrop-blur-md ${
            showControls ? "max-w-[calc(100%-4.5rem)]" : "max-w-[calc(100%-1.5rem)]"
          }`}
        >
          <Film className="h-3 w-3 shrink-0 text-[#C6A56A]" />
          <span className="font-serif italic truncate">{caption}</span>
        </div>
      )}
    </div>
  );
}