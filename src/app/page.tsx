"use client";

import React, { useState, useEffect } from "react";
import CinematicIntro from "@/components/cinematic/CinematicIntro";
import PasswordScreen from "@/components/sections/PasswordScreen";
import WelcomeSection from "@/components/sections/WelcomeSection";
import CelebrationSection from "@/components/sections/CelebrationSection";
import GallerySection from "@/components/sections/GallerySection";
import StoryTimeline from "@/components/sections/StoryTimeline";
import LoveLetterSection from "@/components/sections/LoveLetterSection";
import HiddenMessages from "@/components/sections/HiddenMessages";
import GiftSection from "@/components/sections/GiftSection";
import MusicPlayer from "@/components/music/MusicPlayer";
import CustomCursor from "@/components/ui/CustomCursor";
import RosePetalsCanvas from "@/components/ambient/RosePetalsCanvas";
import StarFieldCanvas from "@/components/ambient/StarFieldCanvas";
import { Lock, Heart, ArrowUp, Menu, X, Play } from "lucide-react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState("welcome");

  // Check existing session and intro status on mount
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

    // Check if intro was already viewed in this browser session
    const viewed = sessionStorage.getItem("subhana_intro_seen");
    if (viewed === "true") {
      setShowIntro(false);
    }

    checkSession();
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
    sessionStorage.setItem("subhana_intro_seen", "true");
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
    setMobileMenuOpen(false);
  };

  // Scroll listener for back-to-top button and active section spy
  useEffect(() => {
    const sections = ["welcome", "celebration", "gallery", "story", "letter", "secrets", "gift"];

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);

      const scrollPosition = window.scrollY + 200;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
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

  return (
    <>
      {/* Desktop Custom Romantic Cursor */}
      <CustomCursor />

      {/* Cinematic Intro Experience */}
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      {/* Checking Authentication State */}
      {isAuthenticated === null ? (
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
      ) : !isAuthenticated ? (
        /* Unauthenticated: Secret Password Screen */
        <>
          <StarFieldCanvas particleCount={30} />
          <RosePetalsCanvas count={18} density="low" />
          <PasswordScreen onUnlockSuccess={handleUnlockSuccess} />
        </>
      ) : (
        /* Authenticated: Full Luxury Experience */
        <main className="relative min-h-screen w-full overflow-x-hidden bg-[#140209] selection:bg-rose-500 selection:text-white">
          {/* Ambient background particles & petals */}
          <StarFieldCanvas particleCount={50} />
          <RosePetalsCanvas count={24} density="medium" />

          {/* Persistent Romantic Audio Player with Vinyl Disc */}
          <MusicPlayer />

          {/* Luxury Sticky Navigation Header */}
          <header className="fixed top-0 left-0 right-0 z-40 border-b border-rose-900/40 bg-[#19030e]/85 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
              {/* Logo / Title */}
              <button
                onClick={() => scrollToSection("welcome")}
                className="flex items-center gap-2 text-left focus-visible:ring-2 focus-visible:ring-amber-300 rounded-lg p-1"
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
              <nav className="hidden md:flex items-center gap-6" aria-label="Main Navigation">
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
                    className={`text-xs font-serif tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 rounded px-1.5 py-0.5 ${
                      activeSection === link.id
                        ? "text-amber-200 font-semibold border-b border-amber-400"
                        : "text-rose-200/80 hover:text-amber-200"
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </nav>

              {/* Replay Intro, Lock Surprise & Mobile Hamburger */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReplayIntro}
                  className="hidden sm:flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-950/40 px-3 py-1 text-xs font-serif text-amber-200 hover:text-white hover:border-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  aria-label="Replay intro animation"
                  title="Replay intro animation"
                >
                  <Play className="h-3 w-3" />
                  <span>Intro</span>
                </button>

                <button
                  onClick={handleLockSurprise}
                  className="flex min-h-[34px] items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/60 px-3 py-1 text-xs font-serif text-rose-300 hover:text-amber-200 hover:border-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  aria-label="Lock website"
                  title="Lock website"
                >
                  <Lock className="h-3 w-3" />
                  <span className="hidden sm:inline">Lock</span>
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex md:hidden h-9 w-9 items-center justify-center rounded-full text-rose-200 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-300"
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {mobileMenuOpen && (
              <div className="md:hidden border-t border-rose-900/40 bg-[#1a030d] px-4 py-4 space-y-1 animate-fade-in shadow-2xl">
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
                    className={`block w-full text-left py-2.5 px-3 rounded-xl text-sm font-serif transition-colors ${
                      activeSection === link.id
                        ? "bg-rose-900/40 text-amber-200 font-semibold"
                        : "text-rose-200 hover:text-amber-200 hover:bg-rose-950/40"
                    }`}
                  >
                    {link.label}
                  </button>
                ))}

                <button
                  onClick={handleReplayIntro}
                  className="block w-full text-left py-2.5 px-3 rounded-xl text-sm font-serif text-amber-300 hover:bg-rose-950/40 transition-colors border-t border-rose-900/40 mt-2"
                >
                  ▶ Replay Intro
                </button>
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
              className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/40 bg-[#250514]/90 text-amber-200 shadow-xl backdrop-blur-md transition-all hover:scale-110 hover:bg-rose-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              aria-label="Scroll back to top"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </main>
      )}
    </>
  );
}
