"use client";

import React, { useState, useEffect } from "react";
import PasswordScreen from "@/components/sections/PasswordScreen";
import WelcomeSection from "@/components/sections/WelcomeSection";
import CelebrationSection from "@/components/sections/CelebrationSection";
import GallerySection from "@/components/sections/GallerySection";
import StoryTimeline from "@/components/sections/StoryTimeline";
import LoveLetterSection from "@/components/sections/LoveLetterSection";
import HiddenMessages from "@/components/sections/HiddenMessages";
import GiftSection from "@/components/sections/GiftSection";
import MusicPlayer from "@/components/music/MusicPlayer";
import RosePetalsCanvas from "@/components/ambient/RosePetalsCanvas";
import StarFieldCanvas from "@/components/ambient/StarFieldCanvas";
import { Lock, Heart, ArrowUp, Menu, X, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/config/content";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Check existing session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        setIsAuthenticated(Boolean(data.authenticated));
      } catch {
        setIsAuthenticated(false);
      }
    }
    checkSession();
  }, []);

  // Scroll listener for back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleUnlockSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLockSurprise = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Serene loading spinner while verifying session
  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#140209] text-rose-200">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-rose-500/20 border-t-amber-400 animate-spin" />
            <Heart className="h-6 w-6 text-rose-500 fill-rose-500 animate-pulse" />
          </div>
          <p className="font-serif text-sm tracking-widest text-amber-200 uppercase">
            Entering Subhana&apos;s World...
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated: Show Secret Password Entrance
  if (!isAuthenticated) {
    return (
      <>
        <StarFieldCanvas particleCount={30} />
        <RosePetalsCanvas count={18} density="low" />
        <PasswordScreen onUnlockSuccess={handleUnlockSuccess} />
      </>
    );
  }

  // Authenticated: Full Luxury Experience
  return (
    <main className="relative min-h-screen w-full bg-[#140209] selection:bg-rose-500 selection:text-white">
      {/* Ambient background particles & petals */}
      <StarFieldCanvas particleCount={50} />
      <RosePetalsCanvas count={24} density="medium" />

      {/* Persistent Romantic Audio Player */}
      <MusicPlayer />

      {/* Luxury Sticky Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-rose-900/40 bg-[#19030e]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo / Title */}
          <button
            onClick={() => scrollToSection("welcome")}
            className="flex items-center gap-2 text-left focus:outline-none"
            aria-label="Scroll to top"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-600/30 border border-amber-400/40 text-rose-400">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <span className="font-serif text-sm font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-100 to-amber-200 sm:text-base">
                Subhana&apos;s World
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] text-rose-300/60 font-serif uppercase tracking-widest">
                • Tanvir
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            {[
              { id: "welcome", label: "Welcome" },
              { id: "celebration", label: "Celebration" },
              { id: "gallery", label: "Memories" },
              { id: "story", label: "Our Story" },
              { id: "letter", label: "Letter" },
              { id: "secrets", label: "Whispers" },
              { id: "gift", label: "The Gift 🎁" },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-xs font-serif tracking-wider text-rose-200/80 hover:text-amber-200 transition-colors focus:outline-none"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Lock Surprise & Mobile Hamburger */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleLockSurprise}
              className="flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/60 px-3 py-1 text-xs font-serif text-rose-300 hover:text-amber-200 hover:border-amber-400 transition-colors focus:outline-none"
              aria-label="Lock website"
              title="Lock website"
            >
              <Lock className="h-3 w-3" />
              <span className="hidden sm:inline">Lock</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-full text-rose-200 hover:text-white focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-rose-900/40 bg-[#1a030d] px-4 py-4 space-y-2 animate-fade-in">
            {[
              { id: "welcome", label: "Welcome" },
              { id: "celebration", label: "Birthday Celebration" },
              { id: "gallery", label: "Photo Memories" },
              { id: "story", label: "Our Little Story" },
              { id: "letter", label: "A Letter From Tanvir" },
              { id: "secrets", label: "Hidden Love Whispers" },
              { id: "gift", label: "Final Surprise Gift 🎁" },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="block w-full text-left py-2 text-sm font-serif text-rose-200 hover:text-amber-200 transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* SECTION 02: Welcome Experience */}
      <WelcomeSection onEnter={() => scrollToSection("celebration")} />

      {/* SECTION 03: Birthday Celebration */}
      <CelebrationSection />

      {/* SECTION 04: Beautiful Photo Gallery */}
      <GallerySection />

      {/* SECTION 05: Our Little Story Timeline */}
      <StoryTimeline />

      {/* SECTION 06: A Letter From Tanvir */}
      <LoveLetterSection />

      {/* SECTION 08: Hidden Love Messages */}
      <HiddenMessages />

      {/* SECTION 09: Final Surprise Gift */}
      <GiftSection />

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-24 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/40 bg-[#250514]/90 text-amber-200 shadow-xl backdrop-blur-md transition-all hover:scale-110 hover:bg-rose-900 focus:outline-none"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </main>
  );
}
