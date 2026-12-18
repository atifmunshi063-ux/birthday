"use client";

import React, { useState, useEffect } from "react";
import CinematicIntro from "@/components/cinematic/CinematicIntro";
import PasswordScreen from "@/components/sections/PasswordScreen";
import WelcomeSection from "@/components/sections/WelcomeSection";
import CelebrationSection from "@/components/sections/CelebrationSection";
import LittleSurprisesSection from "@/components/sections/LittleSurprisesSection";
import GallerySection from "@/components/sections/GallerySection";
import StoryTimeline from "@/components/sections/StoryTimeline";
import LoveLetterSection from "@/components/sections/LoveLetterSection";
import GiftSection from "@/components/sections/GiftSection";
import SecretRoomModal from "@/components/secret-room/SecretRoomModal";
import UserStatusPill from "@/components/auth/UserStatusPill";
import MusicPlayer from "@/components/music/MusicPlayer";
import CustomCursor from "@/components/ui/CustomCursor";
import RosePetalsCanvas from "@/components/ambient/RosePetalsCanvas";
import StarFieldCanvas from "@/components/ambient/StarFieldCanvas";
import { romanticAudio } from "@/lib/audio";
import { Lock, ArrowUp, Menu, X, Play } from "lucide-react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState("welcome");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [secretRoomOpen, setSecretRoomOpen] = useState(false);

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

  // Scroll listener for progress bar, back-to-top button, and active section spy
  useEffect(() => {
    const sections = ["welcome", "celebration", "surprises", "gallery", "story", "letter", "gift"];

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      const progress = totalScroll > 0 ? (currentScroll / totalScroll) * 100 : 0;
      setScrollProgress(progress);

      setShowScrollTop(currentScroll > 400);

      const scrollPosition = currentScroll + 250;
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
    if (typeof window !== "undefined") {
      localStorage.removeItem("subhana_room_participant");
      localStorage.removeItem("subhana_room_auth_uid");
      localStorage.removeItem("subhana_username");
    }
    setIsAuthenticated(false);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (romanticAudio) {
      romanticAudio.playButtonFeedback();
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navChapters = [
    { id: "welcome", label: "02 · THE WORLD" },
    { id: "celebration", label: "03 · BIRTHDAY" },
    { id: "surprises", label: "04 · SURPRISES" },
    { id: "gallery", label: "05 · MEMORIES" },
    { id: "letter", label: "06 · MANUSCRIPT" },
    { id: "gift", label: "07 · THE FINALE" },
  ];

  return (
    <>
      {/* Desktop Custom Romantic Cursor */}
      <CustomCursor />

      {/* Cinematic Intro Experience */}
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      {/* Checking Authentication State */}
      {isAuthenticated === null ? (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#10090C] text-[#F4EDE1]">
          <div className="flex flex-col items-center gap-4">
            <div className="relative flex h-16 w-16 items-center justify-center border border-[#C6A56A]/40 bg-[#15060E]">
              <div className="absolute inset-0 border border-[#C6A56A] animate-ping opacity-30" />
              <span className="font-serif text-sm text-[#C6A56A] font-semibold">T &amp; S</span>
            </div>
            <p className="font-sans text-[10px] tracking-[0.3em] text-[#C6A56A] uppercase">
              ENTERING SUBHANA&apos;S ATELIER...
            </p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        /* Unauthenticated: Secret Password Screen */
        <>
          <StarFieldCanvas particleCount={25} />
          <RosePetalsCanvas count={14} density="low" />
          <PasswordScreen onUnlockSuccess={handleUnlockSuccess} />
        </>
      ) : (
        /* Authenticated: Full Luxury Experience */
        <main className="relative min-h-screen w-full overflow-x-hidden bg-[#10090C] text-[#F4EDE1] selection:bg-[#461426] selection:text-[#F4EDE1]">
          {/* Scroll Progress Hairline at the Very Top */}
          <div className="fixed top-0 left-0 right-0 z-50 h-[1.5px] bg-transparent">
            <div
              className="h-full bg-gradient-to-r from-[#C6A56A] via-[#E2C974] to-[#C6A56A] shadow-[0_0_8px_rgba(198,165,106,0.8)] transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          {/* Ambient background particles & petals */}
          <StarFieldCanvas particleCount={40} />
          <RosePetalsCanvas count={20} density="medium" />

          {/* Persistent Romantic Audio Player with Vinyl Disc */}
          <MusicPlayer />

          {/* Luxury Floating Atelier Navigation Bar */}
          <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#C6A56A]/20 bg-[#10090C]/85 backdrop-blur-2xl transition-all duration-300">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-3 px-3 py-2.5 sm:px-6 sm:py-3 xl:px-8">
              {/* Logo / Atelier Monogram */}
              <button
                onClick={() => scrollToSection("welcome")}
                className="flex shrink-0 items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap focus-visible:ring-1 focus-visible:ring-[#C6A56A] p-0.5 sm:p-1 group cursor-pointer"
                aria-label="Scroll to top of atelier"
              >
                <div className="flex h-8 min-w-[40px] sm:h-9 sm:min-w-[44px] shrink-0 items-center justify-center rounded-sm border border-[#C6A56A]/60 bg-[#15060E] px-1.5 sm:px-2 text-[#C6A56A] shadow-sm transition-colors group-hover:border-[#C6A56A] group-hover:bg-[#210912]">
                  <span className="font-serif text-[10px] sm:text-[11px] font-semibold tracking-wider whitespace-nowrap">T &amp; S</span>
                </div>
                <div className="hidden sm:block whitespace-nowrap">
                  <span className="font-serif text-sm tracking-wide text-[#F4EDE1] group-hover:text-[#C6A56A] transition-colors sm:text-base">
                    Subhana&apos;s World
                  </span>
                  <span className="hidden 2xl:inline-block ml-2 text-[9px] text-[#C6A56A]/70 font-sans uppercase tracking-[0.25em]">
                    · ATELIER
                  </span>
                </div>
              </button>

              {/* Desktop Chapter Navigation */}
              <nav className="hidden xl:flex min-w-0 items-center gap-1 2xl:gap-2" aria-label="Atelier Chapters">
                {navChapters.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => scrollToSection(link.id)}
                    className={`relative shrink-0 whitespace-nowrap px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[10px] 2xl:text-[11px] font-serif tracking-[0.1em] 2xl:tracking-[0.14em] uppercase transition-all cursor-pointer ${
                      activeSection === link.id
                        ? "bg-[#C6A56A]/15 text-[#E8C77D] font-semibold border border-[#C6A56A]/40 shadow-[0_0_12px_rgba(198,165,106,0.25)]"
                        : "text-[#F4EDE1]/70 hover:text-[#F4EDE1] hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span>{link.label}</span>
                  </button>
                ))}
              </nav>

              {/* Right Controls: Secret Room, Replay Intro, Lock & Mobile Trigger */}
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {/* Firebase User Auth Status Pill */}
                <UserStatusPill />

                <button
                  onClick={() => setSecretRoomOpen(true)}
                  className="flex h-8 sm:h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5C78A]/70 bg-gradient-to-r from-[#461426] via-[#2d0c18] to-[#210912] px-2.5 sm:px-3.5 text-[10px] sm:text-[11px] font-serif tracking-wider uppercase text-[#F4EDE1] hover:border-[#E5C78A] hover:brightness-125 transition-all shadow-md active:scale-95 cursor-pointer"
                  aria-label="Secret Room"
                  title="Open Secret Couple Challenge Room"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#E5C78A]" />
                  <span className="sm:hidden">Room</span>
                  <span className="hidden sm:inline">Secret Room</span>
                </button>

                <button
                  onClick={handleReplayIntro}
                  className="hidden sm:flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C6A56A]/40 bg-[#15060E] px-3 text-[11px] font-serif tracking-wider uppercase text-[#C6A56A] hover:border-[#C6A56A] hover:bg-[#210912] transition-colors cursor-pointer"
                  aria-label="Replay prologue animation"
                  title="Replay prologue"
                >
                  <Play className="h-3 w-3 shrink-0" />
                  <span className="hidden 2xl:inline">Prologue</span>
                </button>

                <button
                  onClick={handleLockSurprise}
                  className="flex h-8 sm:h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C6A56A]/40 bg-[#15060E] px-2.5 sm:px-3 text-[11px] font-serif tracking-wider uppercase text-[#D5A1A9] hover:border-[#C6A56A] hover:text-[#F4EDE1] transition-colors cursor-pointer"
                  aria-label="Lock atelier website"
                  title="Lock website"
                >
                  <Lock className="h-3 w-3 shrink-0 text-[#C6A56A]" />
                  <span className="hidden 2xl:inline">Lock</span>
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex xl:hidden h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[#C6A56A]/40 bg-[#15060E] text-[#F4EDE1] hover:border-[#C6A56A] transition-colors cursor-pointer"
                  aria-label="Toggle atelier chapters menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Mobile Dropdown Chapter Directory */}
            {mobileMenuOpen && (
              <div className="xl:hidden border-t border-[#C6A56A]/20 bg-[#10090C]/98 px-5 py-5 space-y-2 animate-fade-in shadow-2xl backdrop-blur-3xl rounded-b-2xl">
                <div className="text-[10px] tracking-[0.25em] uppercase text-[#C6A56A] font-serif border-b border-[#C6A56A]/20 pb-2 font-semibold">
                  ATELIER CHAPTER DIRECTORY
                </div>
                {navChapters.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(link.id);
                    }}
                    className={`flex items-center w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-serif uppercase tracking-wider transition-colors ${
                      activeSection === link.id
                        ? "border border-[#C6A56A]/50 bg-[#210912] text-[#E8C77D] font-bold"
                        : "text-[#F4EDE1]/80 hover:text-[#C6A56A] hover:bg-[#15060E]"
                    }`}
                  >
                    {link.label}
                  </button>
                ))}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSecretRoomOpen(true);
                  }}
                  className="flex items-center w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-serif text-[#E5C78A] bg-[#461426]/60 border border-[#E5C78A]/40 mt-3 font-semibold"
                >
                  🔒 Open Secret Couple Room 🎮
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleReplayIntro();
                  }}
                  className="flex items-center w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-serif text-[#C6A56A] hover:bg-[#15060E] mt-1"
                >
                  ▶ Replay Prologue Introduction
                </button>
              </div>
            )}
          </header>

          {/* CHAPTER 02: The World of Subhana */}
          <WelcomeSection onEnter={() => scrollToSection("celebration")} />

          {/* CHAPTER 03: The Birthday Celebration */}
          <CelebrationSection />

          {/* CHAPTER 04: Little Surprises (Interactive Gift Selection) */}
          <LittleSurprisesSection />

          {/* CHAPTER 05: Our Memories (Photo Gallery & Chronology Memoir) */}
          <GallerySection />
          <StoryTimeline />

          {/* CHAPTER 06: From Tanvir's Heart (Love Letter Manuscript) */}
          <LoveLetterSection />

          {/* CHAPTER 07: The Final Surprise (Theatrical Finale & Warm Hug) */}
          <GiftSection />

          {/* Secret Couple Challenge Room Modal */}
          <SecretRoomModal
            isOpen={secretRoomOpen}
            onClose={() => setSecretRoomOpen(false)}
          />

          {/* Floating Scroll-to-Top Button */}
          {showScrollTop && (
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-40 flex h-10 w-10 items-center justify-center border border-[#C6A56A]/50 bg-[#15060E]/90 text-[#C6A56A] shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:bg-[#210912] active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A56A]"
              aria-label="Return to top of atelier"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </main>
      )}
    </>
  );
}