"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Lock,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  AlertCircle,
  X,
  Radio,
  ArrowRight,
  ShieldCheck,
  Clock,
  UserCheck,
} from "lucide-react";
import confetti from "canvas-confetti";
import { romanticAudio } from "@/lib/audio";
import { Participant } from "@/types/secretRoom";
import { auth } from "@/lib/firebase/config";

interface CustomRoomInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentParticipant: Participant;
  currentRoomId: string;
  onRoomActivated: (newRoomId: string) => void;
}

export default function CustomRoomInviteModal({
  isOpen,
  onClose,
  currentParticipant,
  currentRoomId,
  onRoomActivated,
}: CustomRoomInviteModalProps) {
  // Host state (Tanvir)
  const [invitationCode, setInvitationCode] = useState<string | null>(null);
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hostStatus, setHostStatus] = useState<"idle" | "pending" | "joined">("idle");
  const [timeRemaining, setTimeRemaining] = useState<string>("");

  // Guest state (Subhana)
  const [inputCode, setInputCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [guestStatus, setGuestStatus] = useState<"idle" | "verifying" | "success">("idle");

  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Expiration countdown ticker
  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const diff = expiresAt - Date.now();
      if (diff <= 0) {
        setTimeRemaining("Expired");
        setHostStatus("idle");
      } else {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeRemaining(`${mins}:${secs.toString().padStart(2, "0")}`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  // Host: Poll invitation status while waiting for Subhana to join
  useEffect(() => {
    if (currentParticipant !== "Tanvir" || hostStatus !== "pending" || !invitationId) return;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/secret-room/invite/status?invitationId=${invitationId}`);
        const data = await res.json();
        if (data.success && data.invitation) {
          if (data.invitation.status === "ACCEPTED" || data.room?.isGuestJoined) {
            setHostStatus("joined");
            if (romanticAudio) romanticAudio.playUnlockChime();
            confetti({
              particleCount: 75,
              spread: 70,
              origin: { y: 0.6 },
              colors: ["#39DDE0", "#E8C77D", "#FF65A6"],
            });
            setTimeout(() => {
              onRoomActivated(data.invitation.roomId);
              onClose();
            }, 1800);
          }
        }
      } catch {
        // ignore
      }
    };

    pollTimerRef.current = setInterval(checkStatus, 2500);
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [currentParticipant, hostStatus, invitationId, onRoomActivated, onClose]);

  // Check on mount if an active invitation already exists for host
  useEffect(() => {
    if (!isOpen || currentParticipant !== "Tanvir") return;

    async function fetchExistingInvitation() {
      try {
        const currentUser = auth.currentUser;
        const idToken = currentUser ? await currentUser.getIdToken().catch(() => undefined) : undefined;

        const res = await fetch("/api/secret-room/invite/status", {
          headers: {
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
        });
        const data = await res.json();
        if (data.success && data.invitation && data.invitation.status === "PENDING") {
          setInvitationId(data.invitation.invitationId);
          setExpiresAt(data.invitation.expiresAt);

          let codeToSet = data.invitation.code;
          if (!codeToSet && typeof window !== "undefined") {
            try {
              const cachedId = sessionStorage.getItem("sr_active_invite_id");
              const cachedCode = sessionStorage.getItem("sr_active_invite_code");
              if (cachedId === data.invitation.invitationId && cachedCode) {
                codeToSet = cachedCode;
              }
            } catch {
              // ignore
            }
          }

          if (codeToSet) {
            setInvitationCode(codeToSet);
          }
          setHostStatus("pending");
        }
      } catch {
        // ignore
      }
    }

    fetchExistingInvitation();
  }, [isOpen, currentParticipant]);

  // Host: Create or Regenerate Invitation Code
  const handleCreateInvitation = async () => {
    setIsCreating(true);
    setVerificationError(null);
    try {
      const currentUser = auth.currentUser;
      const idToken = currentUser ? await currentUser.getIdToken().catch(() => undefined) : undefined;

      const res = await fetch("/api/secret-room/invite/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (data.success) {
        setInvitationCode(data.code);
        setInvitationId(data.invitationId);
        setExpiresAt(data.expiresAt);
        setHostStatus("pending");

        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem("sr_active_invite_code", data.code);
            sessionStorage.setItem("sr_active_invite_id", data.invitationId);
            sessionStorage.setItem("sr_active_invite_expires", String(data.expiresAt));
          } catch {
            // ignore
          }
        }

        if (romanticAudio) romanticAudio.playButtonFeedback();
      } else {
        setVerificationError(data.error || "Failed to create invitation.");
      }
    } catch {
      setVerificationError("Network error while creating invitation.");
    } finally {
      setIsCreating(false);
    }
  };

  // Host: Revoke Invitation
  const handleRevokeInvitation = async () => {
    if (!invitationId) return;
    try {
      const currentUser = auth.currentUser;
      const idToken = currentUser ? await currentUser.getIdToken().catch(() => undefined) : undefined;

      await fetch("/api/secret-room/invite/revoke", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({ invitationId, idToken }),
      });
      setInvitationCode(null);
      setInvitationId(null);
      setExpiresAt(null);
      setHostStatus("idle");

      if (typeof window !== "undefined") {
        try {
          sessionStorage.removeItem("sr_active_invite_code");
          sessionStorage.removeItem("sr_active_invite_id");
          sessionStorage.removeItem("sr_active_invite_expires");
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }
  };

  // Copy Code to Clipboard
  const handleCopyCode = useCallback(() => {
    if (!invitationCode) return;
    navigator.clipboard.writeText(invitationCode);
    setCopied(true);
    if (romanticAudio) romanticAudio.playWhisperChime();
    setTimeout(() => setCopied(false), 2500);
  }, [invitationCode]);

  // Guest (Subhana): Submit Invitation Code to Join Room
  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim() || isVerifying) return;

    setIsVerifying(true);
    setVerificationError(null);
    setGuestStatus("verifying");

    try {
      const res = await fetch("/api/secret-room/invite/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inputCode.trim() }),
      });
      const data = await res.json();

      if (data.success) {
        setGuestStatus("success");
        if (romanticAudio) romanticAudio.playUnlockChime();
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.6 },
          colors: ["#FF65A6", "#E8C77D", "#39DDE0"],
        });

        setTimeout(() => {
          onRoomActivated(data.roomId);
          onClose();
        }, 1600);
      } else {
        setGuestStatus("idle");
        setVerificationError(data.error || "Failed to join room.");
      }
    } catch {
      setGuestStatus("idle");
      setVerificationError("Network error while verifying code.");
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Custom Room Invitation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-2xl animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#1C0E28]/98 via-[#140A1E]/98 to-[#0A0310]/98 p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden space-y-6">
        {/* Top Glow Ambient */}
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-36 w-72 bg-radial from-[#C6A56A]/20 to-transparent blur-3xl" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full border border-white/15 bg-white/5 text-white/60 hover:text-white transition-colors cursor-pointer"
          title="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* =========================================================================
            HEADER TITLE BLOCK
            ========================================================================= */}
        <div className="text-center space-y-1.5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8C77D]/40 bg-gradient-to-br from-[#2E0E25] to-[#1A0B2E] text-[#E8C77D] shadow-[0_0_20px_rgba(232,199,125,0.25)] mb-2">
            <ShieldCheck className="h-7 w-7 text-[#E8C77D]" />
          </div>
          <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#E8C77D] font-bold block">
            SECURE PRIVATE MULTIPLAYER
          </span>
          <h2 className="font-cormorant text-2xl sm:text-3xl text-[#F4EDE1] font-semibold">
            {currentParticipant === "Tanvir" ? "Create Your Secret Room" : "Join Secret Sanctuary"}
          </h2>
          <p className="text-xs font-serif italic text-[#D5A1A9] max-w-xs mx-auto">
            {currentParticipant === "Tanvir"
              ? "Generate a private, single-use invitation code to invite Subhana."
              : "Enter the private invitation code provided by Tanvir."}
          </p>
        </div>

        {/* =========================================================================
            HOST VIEW: TANVIR
            ========================================================================= */}
        {currentParticipant === "Tanvir" && (
          <div className="space-y-5">
            {/* Host Error Banner */}
            {verificationError && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300 animate-fade-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{verificationError}</span>
              </div>
            )}

            {hostStatus === "idle" ? (
              <div className="space-y-4 text-center">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-xs text-[#D5A1A9] space-y-2">
                  <p className="text-[#F4EDE1]">
                    Create a private custom sanctuary room with a 15-minute cryptographically secure invitation code.
                  </p>
                  <p className="text-[11px] text-white/50">
                    Maximum capacity: Exactly 2 authenticated members (Tanvir &amp; Subhana).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCreateInvitation}
                  disabled={isCreating}
                  className="w-full inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-6 py-2.5 text-xs font-serif uppercase tracking-widest text-[#F4EDE1] shadow-lg hover:border-[#E8C77D] hover:brightness-110 active:scale-98 disabled:opacity-50 transition-all cursor-pointer font-bold"
                >
                  <Sparkles className="h-4 w-4 text-[#E8C77D]" />
                  <span>{isCreating ? "Generating Code..." : "Create Secret Room"}</span>
                </button>
              </div>
            ) : hostStatus === "pending" ? (
              <div className="space-y-4">
                {/* Code Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0410]/90 border border-[#E8C77D]/40 text-center space-y-2 shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
                  <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#E8C77D] font-bold block">
                    YOUR INVITATION CODE
                  </span>

                  <div className="font-mono text-2xl sm:text-3xl font-extrabold tracking-widest text-[#F4EDE1] select-all py-1">
                    {invitationCode || "SR-••••-••••"}
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E8C77D]/50 bg-[#E8C77D]/10 hover:bg-[#E8C77D]/20 text-[#E8C77D] text-xs font-serif transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>

                    {timeRemaining && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-[11px] font-mono text-[#39DDE0]">
                        <Clock className="h-3 w-3" />
                        <span>{timeRemaining}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Radar Waiting State */}
                <div className="flex items-center justify-center gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF65A6] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF65A6]" />
                  </span>
                  <span className="text-xs font-serif italic text-[#D5A1A9]">
                    Waiting for Subhana to enter the code...
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleCreateInvitation}
                    disabled={isCreating}
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-serif text-[#F4EDE1] hover:border-white/25 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3 text-[#E8C77D]" />
                    <span>Regenerate</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRevokeInvitation}
                    className="inline-flex min-h-[38px] items-center justify-center px-4 rounded-full border border-rose-500/30 bg-rose-950/30 text-rose-300 text-xs font-serif hover:bg-rose-950/60 transition-colors cursor-pointer"
                  >
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Joined Success State */
              <div className="text-center p-6 space-y-2 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl">
                <UserCheck className="h-8 w-8 text-emerald-400 mx-auto" />
                <h4 className="font-serif text-lg text-[#F4EDE1] font-bold">Subhana Joined!</h4>
                <p className="text-xs text-emerald-300 font-serif italic">
                  Entering your encrypted sanctuary...
                </p>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            GUEST VIEW: SUBHANA
            ========================================================================= */}
        {currentParticipant === "Subhana" && (
          <div className="space-y-4">
            {guestStatus === "success" ? (
              <div className="text-center p-6 space-y-2 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl animate-fade-in">
                <UserCheck className="h-8 w-8 text-emerald-400 mx-auto" />
                <h4 className="font-serif text-lg text-[#F4EDE1] font-bold">Successfully Connected!</h4>
                <p className="text-xs text-emerald-300 font-serif italic">
                  Opening your private room with Tanvir...
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoinRoom} className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label htmlFor="invitationCodeInput" className="text-[10px] font-serif uppercase tracking-wider text-white/50 block">
                    Enter Invitation Code:
                  </label>
                  <div className="relative">
                    <input
                      id="invitationCodeInput"
                      type="text"
                      value={inputCode}
                      onChange={(e) => {
                        setInputCode(e.target.value.toUpperCase());
                        setVerificationError(null);
                      }}
                      placeholder="SR-XXXX-XXXX"
                      maxLength={14}
                      className="w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 pl-10 text-center font-mono text-lg font-bold tracking-widest text-[#F4EDE1] placeholder:text-white/20 focus:border-[#E8C77D] focus:outline-none shadow-inner"
                      disabled={isVerifying}
                      autoFocus
                    />
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  </div>
                </div>

                {verificationError && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300 animate-fade-in">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{verificationError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifying || !inputCode.trim()}
                  className="w-full inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#E8C77D]/60 bg-gradient-to-r from-[#461426] via-[#2A0C1A] to-[#1E0812] px-6 py-2.5 text-xs font-serif uppercase tracking-widest text-[#F4EDE1] shadow-lg hover:border-[#E8C77D] hover:brightness-110 active:scale-98 disabled:opacity-50 transition-all cursor-pointer font-bold"
                >
                  {isVerifying ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-[#E8C77D] border-t-transparent rounded-full animate-spin" />
                      <span>Verifying Invitation...</span>
                    </>
                  ) : (
                    <>
                      <span>Join Private Room</span>
                      <ArrowRight className="h-4 w-4 text-[#E8C77D]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center pt-1 border-t border-white/5">
          <span className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#D5A1A9]/60">
            PROTECTED BY ATOMIC ROOM ACTIVATION · MAX 2 PARTICIPANTS
          </span>
        </div>
      </div>
    </div>
  );
}

