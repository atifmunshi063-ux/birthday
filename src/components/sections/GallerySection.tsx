"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Camera, ChevronLeft, ChevronRight, X, Heart, Sparkles, PlusCircle, ZoomIn, ZoomOut } from "lucide-react";
import { SITE_CONFIG, GalleryPhoto } from "@/config/content";

export default function GallerySection() {
  const [photos] = useState<GalleryPhoto[]>(SITE_CONFIG.gallery.photos);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showHowToAdd, setShowHowToAdd] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  const handleNext = useCallback(() => {
    if (selectedIndex === null) return;
    setIsZoomed(false);
    setSelectedIndex((prev) => (prev !== null ? (prev + 1) % photos.length : 0));
  }, [selectedIndex, photos.length]);

  const handlePrev = useCallback(() => {
    if (selectedIndex === null) return;
    setIsZoomed(false);
    setSelectedIndex((prev) => (prev !== null ? (prev - 1 + photos.length) % photos.length : 0));
  }, [selectedIndex, photos.length]);

  const handleClose = () => {
    setSelectedIndex(null);
    setIsZoomed(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, handleNext, handlePrev]);

  // Touch swipe handling for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        handleNext(); // swiped left
      } else {
        handlePrev(); // swiped right
      }
    }
    setTouchStartX(null);
  };

  return (
    <section
      id="gallery"
      className="relative min-h-screen w-full bg-gradient-to-b from-[#17030b] via-[#240614] to-[#19030e] px-4 py-20 sm:py-24 text-white"
    >
      <div className="relative z-10 mx-auto max-w-6xl space-y-10 sm:space-y-12">
        {/* Section Pill & Title */}
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-rose-950/60 px-4 sm:px-5 py-1.5 sm:py-2 backdrop-blur-md shadow-lg">
            <Camera className="h-4 w-4 text-amber-300" />
            <span className="text-[11px] sm:text-xs uppercase tracking-widest font-serif text-amber-200">
              Visual Memories
            </span>
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-amber-200 px-2">
            {SITE_CONFIG.gallery.title}
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm md:text-base font-sans text-rose-200/80 px-2">
            {SITE_CONFIG.gallery.subtitle}
          </p>
        </div>

        {/* ZERO PHOTOS CASE */}
        {photos.length === 0 && (
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-amber-500/40 bg-[#280718]/70 p-8 text-center space-y-4 backdrop-blur-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-950/70 border border-amber-400/40 text-amber-300">
              <Camera className="h-8 w-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-amber-200">
              A Gallery Waiting For Your Story
            </h3>
            <p className="text-xs sm:text-sm text-rose-200/80 font-sans leading-relaxed">
              No personal photographs have been added yet. You can easily drop your favorite pictures of Subhana into{" "}
              <code className="text-amber-300">/public/photos/</code> to display them here!
            </p>
            <button
              onClick={() => setShowHowToAdd(!showHowToAdd)}
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-rose-900/40 px-4 py-2 text-xs font-serif text-amber-200 hover:bg-rose-900 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Show photo setup guide</span>
            </button>
          </div>
        )}

        {/* SINGLE PHOTO CASE */}
        {photos.length === 1 && (
          <div className="mx-auto max-w-lg">
            <div
              onClick={() => setSelectedIndex(0)}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-[#280717]/90 shadow-2xl transition-all duration-500 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-amber-300"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedIndex(0);
              }}
              aria-label={`Open photo ${photos[0].title}`}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/40">
                <Image
                  src={photos[0].url}
                  alt={photos[0].title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 500px"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1b030e] via-transparent to-black/20" />
              </div>
              <div className="p-6 text-center space-y-2">
                <h3 className="font-serif text-xl font-bold text-amber-200">
                  {photos[0].title}
                </h3>
                <p className="text-xs sm:text-sm text-rose-200/80 font-sans">
                  {photos[0].caption}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MULTIPLE PHOTOS CASE (MASONRY / EDITORIAL GRID) */}
        {photos.length > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => setSelectedIndex(index)}
                className="group relative cursor-pointer overflow-hidden rounded-3xl border border-rose-900/60 bg-[#280717]/80 shadow-lg transition-all duration-500 hover:-translate-y-2 hover:border-amber-400/60 hover:shadow-[0_15px_40px_rgba(244,63,94,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedIndex(index);
                }}
                aria-label={`Open photo ${photo.title}`}
              >
                {/* Image Container */}
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/40">
                  <Image
                    src={photo.url}
                    alt={photo.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                  />

                  {/* Vignette overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b030e] via-transparent to-black/20 opacity-80 group-hover:opacity-50 transition-opacity" />

                  {/* Tag Badge */}
                  {photo.tag && (
                    <span className="absolute top-3 sm:top-4 left-3 sm:left-4 rounded-full border border-amber-400/40 bg-black/60 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-serif text-amber-200 backdrop-blur-md">
                      {photo.tag}
                    </span>
                  )}

                  {/* Date badge */}
                  {photo.date && (
                    <span className="absolute top-3 sm:top-4 right-3 sm:right-4 rounded-full bg-rose-950/70 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-sans text-rose-200 backdrop-blur-md">
                      {photo.date}
                    </span>
                  )}
                </div>

                {/* Caption & Title */}
                <div className="p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-rose-100 group-hover:text-amber-200 transition-colors">
                      {photo.title}
                    </h3>
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400/50 group-hover:text-amber-300 transition-colors" />
                  </div>
                  <p className="text-xs text-rose-200/70 font-sans line-clamp-2 leading-relaxed">
                    {photo.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How to add photographs helper box */}
        <div className="mt-8 text-center">
          <button
            onClick={() => setShowHowToAdd(!showHowToAdd)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-rose-500/20 bg-rose-950/30 px-4 py-2 text-xs font-serif text-rose-300 hover:text-amber-200 transition-colors focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>How to add your own photographs anytime</span>
          </button>

          {showHowToAdd && (
            <div className="mx-auto mt-4 max-w-lg rounded-2xl border border-amber-500/30 bg-[#2b0818]/90 p-4 sm:p-5 text-left text-xs text-rose-200 font-sans shadow-xl backdrop-blur-md space-y-2 animate-fade-in">
              <h4 className="font-serif font-bold text-amber-200 text-sm">
                Adding Photographs for Subhana:
              </h4>
              <p>
                1. Place your photo files into the project&apos;s{" "}
                <code className="text-amber-300">/public/photos/</code> directory (e.g.{" "}
                <code className="text-amber-300">photo1.jpg</code>).
              </p>
              <p>
                2. Open <code className="text-amber-300">src/config/content.ts</code> and update the{" "}
                <code className="text-amber-300">gallery.photos</code> array with your titles, captions, and file paths.
              </p>
              <p className="text-rose-300/70 italic">
                The gallery automatically adapts to zero, one, or any number of photos with full lightbox preview!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 sm:p-6 backdrop-blur-2xl animate-fade-in"
          onClick={handleClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview lightbox"
        >
          {/* Top Controls Bar */}
          <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(!isZoomed);
              }}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:scale-105 focus-visible:ring-2 focus-visible:ring-amber-300"
              aria-label={isZoomed ? "Zoom out" : "Zoom in"}
            >
              {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
            </button>

            <button
              onClick={handleClose}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:scale-105 focus-visible:ring-2 focus-visible:ring-amber-300"
              aria-label="Close photo preview"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          {/* Navigation Prev */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-50 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-xl backdrop-blur-md transition-all hover:bg-rose-900/60 hover:scale-110 focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>

          {/* Navigation Next */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-50 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-xl backdrop-blur-md transition-all hover:bg-rose-900/60 hover:scale-110 focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>

          {/* Content Card */}
          <div
            className="relative max-h-[92vh] max-w-4xl w-full overflow-hidden rounded-3xl border border-amber-500/40 bg-[#1e0410] shadow-[0_25px_70px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`relative h-[55vh] sm:h-[60vh] max-h-[600px] w-full bg-black overflow-hidden transition-transform duration-300 ${
                isZoomed ? "scale-125 cursor-zoom-out" : "cursor-zoom-in"
              }`}
              onClick={() => setIsZoomed(!isZoomed)}
            >
              <Image
                src={activePhoto.url}
                alt={activePhoto.title}
                fill
                className="object-contain"
                priority
              />
            </div>

            {/* Bottom Info bar */}
            <div className="p-4 sm:p-6 bg-gradient-to-t from-[#2a0616] to-[#1c030e] border-t border-rose-900/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <h3 className="font-serif text-lg sm:text-2xl font-bold text-amber-200">
                    {activePhoto.title}
                  </h3>
                  {activePhoto.date && (
                    <span className="rounded-full bg-rose-950 border border-rose-800/50 px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs text-rose-300">
                      {activePhoto.date}
                    </span>
                  )}
                </div>
                <span className="text-xs font-serif text-rose-300/60">
                  {selectedIndex !== null ? selectedIndex + 1 : 1} / {photos.length}
                </span>
              </div>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-rose-100/90 font-sans leading-relaxed">
                {activePhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
