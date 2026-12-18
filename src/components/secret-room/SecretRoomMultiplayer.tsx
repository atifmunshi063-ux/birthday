"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Sparkles,
  X,
  Volume2,
  VolumeX,
  Copy,
  Check,
  LogOut,
  Gamepad2,
  MessageCircle,
  Flame,
  Award,
  Sparkle,
  Key,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  Participant,
  RoomState,
  ClientAction,
  RPSMove,
  WinnerCommand,
  ChatMessage,
  TruthDareItem,
} from "@/types/secretRoom";
import {
  COUPLE_CHALLENGES,
  ChallengeCategory,
  CoupleChallenge,
} from "@/config/challenges";
import MysteryWheel from "./MysteryWheel";
import ScratchCard from "./ScratchCard";
import UserStatusPill from "@/components/auth/UserStatusPill";
import FirebaseAuthModal from "@/components/auth/FirebaseAuthModal";
import SecretRoomLoginModal from "./SecretRoomLoginModal";
import CustomRoomInviteModal from "./CustomRoomInviteModal";
import { logoutSecretRoom } from "@/lib/firebase/auth";
import RPSDuelArena from "./RPSDuelArena";
import LiveChat from "./LiveChat";
import TruthDareArena from "./TruthDareArena";
import Achievements3D from "./Achievements3D";
import { romanticAudio } from "@/lib/audio";
import { cleanupSessionCrypto } from "@/lib/crypto/e2ee";

interface SecretRoomMultiplayerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SecretRoomMultiplayer({
  isOpen,
  onClose,
}: SecretRoomMultiplayerProps) {
  // Password Lock Gate
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Participant Identity & Consent
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [hasConsented, setHasConsented] = useState(false);
  const [roomCode, setRoomCode] = useState("SUBHANA-FOREVER");
  const [copiedCode, setCopiedCode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Real-time Room State
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Active Center Tab: CHAT IS NOW THE PRIMARY EXPERIENCE
  const [activeTab, setActiveTab] = useState<"chat" | "rps" | "truth-dare" | "challenges" | "achievements">("chat");
  const [agreedConsentCheckbox, setAgreedConsentCheckbox] = useState(false);

  // Scratch card & wheel state
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory>("romantic");
  const [currentChallenge, setCurrentChallenge] = useState<CoupleChallenge | null>(null);
  const [recentChallengeIds, setRecentChallengeIds] = useState<string[]>([]);

  const sseRef = useRef<EventSource | null>(null);
  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved participant & consent from localStorage and verify session
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedRoom = localStorage.getItem("subhana_active_room_code");
        if (savedRoom && savedRoom.trim()) {
          setRoomCode(savedRoom.trim());
        }

        const savedPart = localStorage.getItem("subhana_room_participant");
        if (savedPart === "Tanvir" || savedPart === "Subhana") {
          fetch("/api/secret-room/verify")
            .then((res) => res.json())
            .then((data) => {
              if (data.authenticated && data.participant === savedPart) {
                setSelectedParticipant(savedPart);
                setIsUnlocked(true);
                const savedConsentV2 = localStorage.getItem(`subhana_privacy_accepted_v2_${savedPart}`) === "true";
                setHasConsented(savedConsentV2);
                setAgreedConsentCheckbox(savedConsentV2);
              } else if (!data.authenticated) {
                setIsUnlocked(false);
                setSelectedParticipant(null);
                setHasConsented(false);
              }
            })
            .catch(() => {
              setSelectedParticipant(savedPart);
              const savedConsentV2 = localStorage.getItem(`subhana_privacy_accepted_v2_${savedPart}`) === "true";
              setHasConsented(savedConsentV2);
              setAgreedConsentCheckbox(savedConsentV2);
            });
        }
      } catch {
        // ignore
      }
    }
  }, []);

  // Anti-repetition challenge picker
  const pickRandomChallenge = useCallback(
    (category?: ChallengeCategory | null) => {
      const activeCat = category || selectedCategory || "romantic";
      const categoryChallenges = COUPLE_CHALLENGES.filter((c) => c.category === activeCat);
      if (categoryChallenges.length === 0) return;

      const available = categoryChallenges.filter(
        (c) => !recentChallengeIds.slice(-3).includes(c.id)
      );
      const pool = available.length > 0 ? available : categoryChallenges;
      const picked = pool[Math.floor(Math.random() * pool.length)];

      const finalChallenge: CoupleChallenge = {
        ...picked,
        imageUrl:
          picked.imageUrl ||
          `/challenges/challenge-${String(Math.floor(Math.random() * 94) + 1).padStart(2, "0")}.png`,
      };

      setCurrentChallenge(finalChallenge);
      setRecentChallengeIds((prev) => [...prev.slice(-6), picked.id]);
    },
    [recentChallengeIds, selectedCategory]
  );

  // Initial challenge setup
  useEffect(() => {
    if (isUnlocked && !currentChallenge) {
      pickRandomChallenge("romantic");
    }
  }, [isUnlocked, currentChallenge, pickRandomChallenge]);

  // Dispatch Action Helper
  const dispatchAction = useCallback(
    async (action: ClientAction) => {
      if (!selectedParticipant) return;
      try {
        const res = await fetch("/api/multiplayer/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomCode,
            action,
            participant: selectedParticipant,
          }),
        });
        const data = await res.json();
        if (data.success && data.room) {
          setRoomState(data.room);
        }
      } catch (err) {
        console.error("Action error:", err);
      }
    },
    [roomCode, selectedParticipant]
  );

  // Setup SSE Realtime Stream Connection
  useEffect(() => {
    if (!isOpen || !isUnlocked || !selectedParticipant || !hasConsented) return;

    let isSubscribed = true;

    // Join room action
    dispatchAction({
      type: "join_room",
      participant: selectedParticipant,
      consent: true,
    });

    const sseUrl = `/api/multiplayer/stream?room=${encodeURIComponent(
      roomCode
    )}&participant=${encodeURIComponent(selectedParticipant)}`;
    const eventSource = new EventSource(sseUrl);
    sseRef.current = eventSource;

    eventSource.onopen = () => {
      if (isSubscribed) setIsConnected(true);
    };

    eventSource.addEventListener("room_update", (e) => {
      if (!isSubscribed) return;
      try {
        const data: RoomState = JSON.parse(e.data);
        setRoomState(data);
      } catch (err) {
        console.error("SSE parse error:", err);
      }
    });

    eventSource.onerror = () => {
      if (isSubscribed) setIsConnected(false);
    };

    // Heartbeat every 5 seconds
    heartbeatTimerRef.current = setInterval(() => {
      if (selectedParticipant) {
        dispatchAction({
          type: "heartbeat",
          participant: selectedParticipant,
        });
      }
    }, 5000);

    return () => {
      isSubscribed = false;
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
      if (heartbeatTimerRef.current) {
        clearInterval(heartbeatTimerRef.current);
      }
      if (selectedParticipant) {
        dispatchAction({
          type: "leave_room",
          participant: selectedParticipant,
        });
      }
    };
  }, [isOpen, isUnlocked, selectedParticipant, hasConsented, roomCode, dispatchAction]);

  // Copy Room Code
  const handleCopyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Select Identity
  const handleSelectParticipant = (p: Participant) => {
    setSelectedParticipant(p);
    localStorage.setItem("subhana_room_participant", p);
    const hasConsentedV2 = localStorage.getItem(`subhana_privacy_accepted_v2_${p}`) === "true";
    setHasConsented(hasConsentedV2);
    setAgreedConsentCheckbox(hasConsentedV2);
    if (romanticAudio && !isMuted) romanticAudio.playButtonFeedback();
  };

  // Agree to Privacy & Consent Policy
  const handleAgreeConsent = () => {
    if (!agreedConsentCheckbox || !selectedParticipant) return;
    setHasConsented(true);
    localStorage.setItem(`subhana_privacy_accepted_v2_${selectedParticipant}`, "true");
    if (romanticAudio && !isMuted) romanticAudio.playWhisperChime();
  };

  // Safe Exit and Clean Up
  const handleExitRoom = () => {
    cleanupSessionCrypto();
    if (selectedParticipant) {
      dispatchAction({
        type: "leave_room",
        participant: selectedParticipant,
      });
    }
    onClose();
  };

  // Secure Logout and Account Switch
  const handleLogoutAndSwitch = async () => {
    cleanupSessionCrypto();
    if (selectedParticipant) {
      dispatchAction({
        type: "leave_room",
        participant: selectedParticipant,
      });
    }
    await logoutSecretRoom();
    setIsUnlocked(false);
    setSelectedParticipant(null);
    setHasConsented(false);
    setAgreedConsentCheckbox(false);
  };

  // Wheel category selection handler (Wheel is the master controller)
  const handleWheelCategorySelected = (category: ChallengeCategory) => {
    setSelectedCategory(category);
    pickRandomChallenge(category);
    if (selectedParticipant) {
      dispatchAction({
        type: "wheel_category_change",
        category,
      });
    }
  };

  const handleAcceptScratchChallenge = (challenge: CoupleChallenge) => {
    if (selectedParticipant) {
      dispatchAction({
        type: "award_points",
        participant: selectedParticipant,
        points: challenge.rewardPoints,
        reason: `Completed Challenge: "${challenge.name}"`,
        relatedEventId: challenge.id,
      });
    }
  };

  if (!isOpen) return null;

  const opponent: Participant | null = selectedParticipant
    ? selectedParticipant === "Tanvir"
      ? "Subhana"
      : "Tanvir"
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secret Couple Sanctuary"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-0 sm:p-3 md:p-4 backdrop-blur-3xl animate-fade-in"
    >
      {/* 3D LUXURY CHASSIS */}
      <div className="relative w-full max-w-7xl h-[100dvh] sm:h-[95dvh] rounded-none sm:rounded-3xl border-0 sm:border sm:border-white/[0.08] bg-gradient-to-b from-[#160B24] via-[#10071A] to-[#08020D] shadow-[0_30px_100px_rgba(0,0,0,0.98),0_0_50px_rgba(135,91,255,0.15)] overflow-hidden flex flex-col justify-between">
        {/* Soft Ambient Top Glow */}
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[450px] w-full max-w-3xl bg-radial from-[#875BFF]/20 via-[#FF65A6]/10 to-transparent blur-3xl" />

        {/* =========================================================================
            TOP COMPACT NAVIGATION BAR
            ========================================================================= */}
        <div className="relative z-20 flex flex-wrap items-center justify-between border-b border-white/[0.08] bg-[#160B24]/90 px-2.5 py-2 sm:px-6 sm:py-3 backdrop-blur-xl shrink-0 gap-1.5 sm:gap-2">
          {/* Brand & Participant Presence */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-[#E8C77D]/50 bg-gradient-to-br from-[#875BFF] via-[#FF65A6] to-[#35132D] text-[#E8C77D] shadow-[0_0_15px_rgba(232,199,125,0.3)]">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-xs sm:text-base tracking-wide text-[#F4EDE1] font-bold truncate">
                  Secret Sanctuary
                </span>
                <span className="hidden sm:inline-block text-[9px] font-mono uppercase bg-[#875BFF]/20 text-[#39DDE0] px-2 py-0.5 rounded-full border border-[#875BFF]/40">
                  Private
                </span>
              </div>

              {/* Online status indicator */}
              {roomState && (
                <div className="flex items-center gap-2 text-[10px] text-white/50 font-sans mt-0.5">
                  <span className="flex items-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        roomState.participants.Tanvir.online ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-white/20"
                      }`}
                    />
                    <span className="text-[#39DDE0] font-medium">Tanvir</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        roomState.participants.Subhana.online ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-white/20"
                      }`}
                    />
                    <span className="text-[#FF65A6] font-medium">Subhana</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Center Navigation Tabs (Only visible when unlocked & consented) */}
          {isUnlocked && selectedParticipant && hasConsented && (
            <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-start sm:justify-center gap-1 p-1 bg-[#0B0410]/80 rounded-2xl border border-white/10 shadow-inner overflow-x-auto flex-nowrap">
              {/* PRIMARY TAB: LIVE CHAT */}
              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans font-medium transition-all cursor-pointer relative ${
                  activeTab === "chat"
                    ? "bg-gradient-to-r from-[#FF65A6] to-[#875BFF] text-white font-bold shadow-[0_0_15px_rgba(255,101,166,0.35)]"
                    : "text-[#D5A1A9] hover:text-white hover:bg-white/5"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Chat</span>
                {roomState &&
                  opponent &&
                  roomState.chat.filter(
                    (m) =>
                      m.sender === opponent &&
                      (!m.readBy || !m.readBy.includes(selectedParticipant))
                  ).length > 0 && (
                    <span className="h-2 w-2 rounded-full bg-[#39DDE0] animate-ping shrink-0" />
                  )}
              </button>

              {/* SECONDARY EXPERIENCES: RPS DUEL */}
              <button
                type="button"
                onClick={() => setActiveTab("rps")}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans font-medium transition-all cursor-pointer ${
                  activeTab === "rps"
                    ? "bg-[#39DDE0] text-[#130B20] font-bold shadow-[0_0_15px_rgba(57,221,224,0.35)]"
                    : "text-[#D5A1A9] hover:text-white hover:bg-white/5"
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                <span>RPS</span>
              </button>

              {/* SECONDARY EXPERIENCES: TRUTH & DARE */}
              <button
                type="button"
                onClick={() => setActiveTab("truth-dare")}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans font-medium transition-all cursor-pointer relative ${
                  activeTab === "truth-dare"
                    ? "bg-[#875BFF] text-white font-bold shadow-[0_0_15px_rgba(135,91,255,0.35)]"
                    : "text-[#D5A1A9] hover:text-white hover:bg-white/5"
                }`}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span>Truth &amp; Dare</span>
                {roomState?.truthDare.current &&
                  roomState.truthDare.current.status === "pending" && (
                    <span className="h-2 w-2 rounded-full bg-[#FF65A6] animate-pulse shrink-0" />
                  )}
              </button>

              {/* SECONDARY EXPERIENCES: WHEEL & CHALLENGES */}
              <button
                type="button"
                onClick={() => setActiveTab("challenges")}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans font-medium transition-all cursor-pointer ${
                  activeTab === "challenges"
                    ? "bg-gradient-to-r from-[#E8C77D] to-[#FF65A6] text-[#130B20] font-bold shadow-[0_0_15px_rgba(232,199,125,0.35)]"
                    : "text-[#D5A1A9] hover:text-white hover:bg-white/5"
                }`}
              >
                <Sparkle className="h-3.5 w-3.5 shrink-0" />
                <span>Challenges</span>
              </button>

              {/* SECONDARY EXPERIENCES: 3D VAULT */}
              <button
                type="button"
                onClick={() => setActiveTab("achievements")}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans font-medium transition-all cursor-pointer ${
                  activeTab === "achievements"
                    ? "bg-[#E8C77D] text-[#130B20] font-bold shadow-[0_0_15px_rgba(232,199,125,0.35)]"
                    : "text-[#D5A1A9] hover:text-white hover:bg-white/5"
                }`}
              >
                <Award className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">3D Vault</span>
              </button>
            </div>
          )}

          {/* Right Action Controls: Identity Pill, Room Code, Sound & Exit */}
          <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <UserStatusPill />
            {isUnlocked && selectedParticipant && (
              <>
                {/* Playing As Badge */}
                <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-sans text-[#F4EDE1]">
                  <span>{selectedParticipant === "Tanvir" ? "🤴 Tanvir" : "👸 Subhana"}</span>
                </span>

                {/* Switch Account Button */}
                <button
                  type="button"
                  onClick={handleLogoutAndSwitch}
                  className="flex items-center gap-1 border border-white/10 bg-white/5 px-2.5 py-1 rounded-full text-xs font-sans text-[#D5A1A9] hover:text-[#FF65A6] hover:border-[#FF65A6]/40 transition-colors cursor-pointer"
                  title="Switch Account / Sign Out"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden lg:inline text-[11px]">Switch</span>
                </button>

                {/* Custom Room Invite Action */}
                {selectedParticipant === "Tanvir" ? (
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(true)}
                    className="flex items-center gap-1.5 border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-3 py-1 rounded-full text-xs font-serif text-[#F4EDE1] hover:border-[#E8C77D] hover:brightness-110 shadow-sm transition-all cursor-pointer"
                    title="Create Private Room & Invite Subhana"
                  >
                    <Sparkles className="h-3 w-3 text-[#E8C77D]" />
                    <span className="hidden sm:inline">Invite Subhana</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(true)}
                    className="flex items-center gap-1.5 border border-[#FF65A6]/40 bg-[#FF65A6]/10 px-3 py-1 rounded-full text-xs font-serif text-[#FF65A6] hover:bg-[#FF65A6]/20 shadow-sm transition-all cursor-pointer"
                    title="Enter Invitation Code to Join Private Room"
                  >
                    <Key className="h-3 w-3 text-[#FF65A6]" />
                    <span className="hidden sm:inline">Join Code</span>
                  </button>
                )}

                {/* Room Code Badge */}
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(true)}
                  className="hidden sm:flex items-center gap-1 border border-[#39DDE0]/30 bg-[#39DDE0]/10 px-2.5 py-1 rounded-full text-xs font-mono text-[#39DDE0] hover:bg-[#39DDE0]/20 transition-colors cursor-pointer"
                  title="Click to view Room & Invitation details"
                >
                  <span className="max-w-[110px] truncate">{roomCode}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                </button>

                {/* Sound Toggle */}
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-1.5 rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title={isMuted ? "Unmute audio" : "Mute audio"}
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleExitRoom}
              className="flex items-center gap-1 border border-white/15 bg-white/5 px-2.5 py-1 rounded-full text-xs font-sans text-white/70 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
            >
              <span>Exit</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            MAIN BODY / CENTERAL INTERACTION AREA
            ========================================================================= */}
        <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col overflow-hidden">
          {!isUnlocked || !selectedParticipant ? (
            /* STATE 1 & 2: LOGIN MODAL POPUP */
            <SecretRoomLoginModal
              isOpen={isOpen}
              onClose={handleExitRoom}
              onSuccess={(user, role) => {
                setSelectedParticipant(role);
                setIsUnlocked(true);
                const savedConsentV2 =
                  localStorage.getItem(`subhana_privacy_accepted_v2_${role}`) === "true";
                setHasConsented(savedConsentV2);
                setAgreedConsentCheckbox(savedConsentV2);
              }}
              initialRole={selectedParticipant}
            />
          ) : !hasConsented ? (
            /* STATE 3: PRIVACY & CONSENT GATE */
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
              <div
                tabIndex={-1}
                className="max-w-xl w-full rounded-3xl border border-white/10 bg-gradient-to-b from-[#1C0D2A] via-[#140B1E] to-[#0D0516] p-6 sm:p-8 text-left space-y-5 shadow-[0_30px_90px_rgba(0,0,0,0.95)] animate-fade-in relative"
              >
                {/* Header with Title & Close */}
                <div className="flex items-start justify-between border-b border-white/10 pb-3">
                  <div className="space-y-0.5">
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F4EDE1]">
                      Your Secret Sanctuary ❤️
                    </h2>
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#39DDE0] font-sans font-semibold">
                      Private &amp; Encrypted Couple Space
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExitRoom}
                    className="p-1 rounded-full border border-white/15 bg-white/5 text-white/60 hover:text-white transition-colors cursor-pointer"
                    title="Close and exit room"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Privacy and Consent Sections */}
                <div className="space-y-3.5 max-h-[48vh] overflow-y-auto pr-1 text-xs font-sans text-[#D5A1A9] leading-relaxed">
                  <div className="space-y-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                    <h4 className="text-[#E8C77D] font-sans text-xs uppercase tracking-wider font-bold">
                      SECTION 1 — Private Communication
                    </h4>
                    <p className="text-[#F4EDE1]/90">
                      Your conversations and personal media are protected using encryption designed to restrict access exclusively to authorized members.
                    </p>
                  </div>

                  <div className="space-y-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                    <h4 className="text-[#E8C77D] font-sans text-xs uppercase tracking-wider font-bold">
                      SECTION 2 — Only Two Members
                    </h4>
                    <p className="text-[#F4EDE1]/90">
                      This private space is designed exclusively for Tanvir and Subhana. No third parties can join or view your conversation.
                    </p>
                  </div>

                  <div className="space-y-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                    <h4 className="text-[#E8C77D] font-sans text-xs uppercase tracking-wider font-bold">
                      SECTION 3 — Temporary Local Data
                    </h4>
                    <p className="text-[#F4EDE1]/90">
                      Temporary decrypted files and local cache are cleared when you exit the room. Encrypted content is safely synced to private cloud storage.
                    </p>
                  </div>

                  <div className="space-y-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                    <h4 className="text-[#E8C77D] font-sans text-xs uppercase tracking-wider font-bold">
                      SECTION 4 — Respect &amp; Consent
                    </h4>
                    <p className="text-[#F4EDE1]/90">
                      Respect each other&apos;s privacy, personal photographs, and messages. Feel free to share memories and communicate with love and trust.
                    </p>
                  </div>
                </div>

                {/* Mandatory Consent Checkbox */}
                <div className="pt-3 border-t border-white/10 space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer group select-none">
                    <input
                      type="checkbox"
                      checked={agreedConsentCheckbox}
                      onChange={(e) => setAgreedConsentCheckbox(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#10071A] text-[#39DDE0] focus:ring-[#39DDE0] focus:ring-offset-0 cursor-pointer accent-[#39DDE0]"
                    />
                    <span className="text-xs font-sans text-[#F4EDE1] group-hover:text-white transition-colors">
                      I have read and agree to the Secret Room privacy and consent rules.
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleAgreeConsent}
                    disabled={!agreedConsentCheckbox}
                    className="w-full inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-6 py-2.5 text-xs font-serif uppercase tracking-[0.2em] text-[#F4EDE1] shadow-[0_10px_25px_rgba(0,0,0,0.8)] hover:border-[#E8C77D] hover:brightness-110 active:scale-98 disabled:opacity-30 disabled:pointer-events-none transition-all font-bold cursor-pointer"
                  >
                    <Check className="h-4 w-4 text-[#E8C77D]" />
                    <span>Enter Secret Sanctuary</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* STATE 4: THE CHAT-FIRST SANCTUARY ARENA */
            <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
              {/* LOADING STATE FOR REALTIME TABS WHEN roomState IS NOT YET READY */}
              {(activeTab === "chat" || activeTab === "rps" || activeTab === "truth-dare" || activeTab === "achievements") && !roomState && (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center text-[#D5A1A9]">
                  <Sparkles className="h-7 w-7 text-[#E8C77D] animate-pulse" />
                  <p className="font-serif text-base text-[#F4EDE1]">
                    Connecting to Secret Sanctuary...
                  </p>
                  <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-white/40">
                    Establishing secure realtime link
                  </p>
                </div>
              )}

              {activeTab === "chat" && roomState && opponent && (
                <div className="flex-1 min-h-0 w-full p-2 sm:p-4 flex flex-col overflow-hidden animate-fade-in">
                  <LiveChat
                    currentParticipant={selectedParticipant}
                    messages={roomState.chat}
                    opponentTyping={roomState.participants[opponent]?.isTyping || false}
                    opponentOnline={roomState.participants[opponent]?.online || false}
                    onSendMessage={(msg, clientMessageId) =>
                      dispatchAction({
                        type: "send_chat",
                        message: msg,
                        clientMessageId,
                      })
                    }
                    onTyping={(isTyping) =>
                      dispatchAction({
                        type: "set_typing",
                        participant: selectedParticipant,
                        isTyping,
                      })
                    }
                    onDeleteMessage={(messageId) =>
                      dispatchAction({
                        type: "delete_chat",
                        participant: selectedParticipant,
                        messageId,
                      })
                    }
                    onReadMessages={(messageIds) =>
                      dispatchAction({
                        type: "read_receipt",
                        participant: selectedParticipant,
                        messageIds,
                      })
                    }
                    onViewOnceOpened={(messageId) =>
                      dispatchAction({
                        type: "view_once_opened",
                        messageId,
                        participant: selectedParticipant,
                      })
                    }
                    onPhotoSaveRequest={(messageId, mediaId) =>
                      dispatchAction({
                        type: "photo_save_request",
                        messageId,
                        mediaId,
                        from: selectedParticipant,
                        to: opponent,
                      })
                    }
                    onPhotoSaveDecision={(messageId, mediaId, decision) =>
                      dispatchAction({
                        type: "photo_save_decision",
                        messageId,
                        mediaId,
                        decision,
                        decisionBy: selectedParticipant,
                      })
                    }
                    onClearChat={() =>
                      dispatchAction({
                        type: "clear_chat",
                        participant: selectedParticipant,
                      })
                    }
                  />
                </div>
              )}

              {/* SECONDARY TAB: RPS DUEL */}
              {activeTab === "rps" && roomState && (
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-5xl mx-auto w-full animate-fade-in">
                  <RPSDuelArena
                    currentParticipant={selectedParticipant}
                    rpsState={roomState.rps}
                    onSendMove={(move: RPSMove) =>
                      dispatchAction({
                        type: "rps_move",
                        participant: selectedParticipant,
                        move,
                      })
                    }
                    onRematch={() =>
                      dispatchAction({
                        type: "rps_rematch",
                        participant: selectedParticipant,
                      })
                    }
                    onNextRound={() =>
                      dispatchAction({
                        type: "rps_next_round",
                        participant: selectedParticipant,
                      })
                    }
                    onSendWinnerCommand={(command) =>
                      dispatchAction({
                        type: "rps_winner_command",
                        command,
                      })
                    }
                    onCommandAction={(commandId, action, counterSuggestion) =>
                      dispatchAction({
                        type: "rps_command_action",
                        commandId,
                        action,
                        counterSuggestion,
                      })
                    }
                  />
                </div>
              )}

              {/* SECONDARY TAB: TRUTH & DARE */}
              {activeTab === "truth-dare" && roomState && (
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-5xl mx-auto w-full animate-fade-in">
                  <TruthDareArena
                    currentParticipant={selectedParticipant}
                    currentChallenge={roomState.truthDare.current}
                    history={roomState.truthDare.history}
                    onSubmitChallenge={(item) =>
                      dispatchAction({
                        type: "truth_dare_submit",
                        item,
                      })
                    }
                    onActionChallenge={(itemId, action, response) =>
                      dispatchAction({
                        type: "truth_dare_action",
                        itemId,
                        action,
                        response,
                      })
                    }
                  />
                </div>
              )}

              {/* SECONDARY TAB: MYSTERY WHEEL & SCRATCH CHALLENGES */}
              {activeTab === "challenges" && (
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-6xl mx-auto w-full space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch w-full">
                    {/* CARD 1: MYSTERY WHEEL */}
                    <div className="flex flex-col items-center justify-between w-full bg-[#0E0517]/85 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.85)] min-h-[440px]">
                      <MysteryWheel
                        selectedCategory={selectedCategory}
                        onCategorySelected={handleWheelCategorySelected}
                      />
                    </div>

                    {/* CARD 2: SCRATCH CARD */}
                    <div className="flex flex-col items-center justify-center w-full bg-[#0E0517]/85 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.85)] min-h-[440px]">
                      {currentChallenge ? (
                        <ScratchCard
                          challenge={currentChallenge}
                          onAccept={handleAcceptScratchChallenge}
                          onSkip={() => pickRandomChallenge(selectedCategory)}
                          onTryAnother={() => pickRandomChallenge(selectedCategory)}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-sm mx-auto my-auto animate-fade-in">
                          <div className="relative">
                            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-[#E8C77D]/60 bg-gradient-to-br from-[#35132D] via-[#1E0D2C] to-[#130B20] text-3xl shadow-[0_0_30px_rgba(232,199,125,0.3)]">
                              ✨
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#E8C77D] font-bold block">
                              DAILY MYSTERY SCRATCH CARD
                            </span>
                            <h3 className="font-serif text-2xl sm:text-3xl text-[#F4EDE1] font-semibold">
                              Awaits Tonight&apos;s Destiny
                            </h3>
                            <p className="font-serif italic text-xs sm:text-sm text-[#D5A1A9] leading-relaxed">
                              Spin the Mystery Wheel to reveal tonight&apos;s couple challenge, or tap quick draw.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => pickRandomChallenge(null)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-6 py-2.5 text-xs font-serif uppercase tracking-widest text-[#F4EDE1] shadow-lg hover:border-[#E8C77D] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#E8C77D]" />
                            <span>Quick Draw Challenge</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SECONDARY TAB: 3D VAULT & ACHIEVEMENTS */}
              {activeTab === "achievements" && roomState && (
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-5xl mx-auto w-full animate-fade-in">
                  <Achievements3D
                    totals={roomState.points.totals}
                    completedCount={roomState.points.completedCount}
                    ledger={roomState.points.ledger}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================================================
            BOTTOM STATUS FOOTER
            ========================================================================= */}
        <div className="relative z-20 border-t border-white/[0.08] bg-[#0E0517]/95 px-4 sm:px-6 py-2.5 text-center text-[10px] font-sans uppercase tracking-[0.25em] text-[#D5A1A9]/70 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" : "bg-amber-400"
              }`}
            />
            <span>{isConnected ? "Realtime Link Synchronized" : "Establishing Link..."}</span>
          </span>
          <span className="hidden sm:inline">A LITTLE WORLD MADE FOR SUBHANA · TANVIR &amp; SUBHANA ❤️</span>
        </div>
      </div>

      {/* Firebase Authentication Modal */}
      <FirebaseAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          const name = (user.displayName || user.email || "").toLowerCase();
          if (name.includes("tanvir")) {
            handleSelectParticipant("Tanvir");
          } else {
            handleSelectParticipant("Subhana");
          }
        }}
      />

      {/* Custom Room Invitation Modal */}
      {selectedParticipant && (
        <CustomRoomInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          currentParticipant={selectedParticipant}
          currentRoomId={roomCode}
          onRoomActivated={(newRoomId) => {
            setRoomCode(newRoomId);
            if (typeof window !== "undefined") {
              localStorage.setItem("subhana_active_room_code", newRoomId);
            }
          }}
        />
      )}
    </div>
  );
}
