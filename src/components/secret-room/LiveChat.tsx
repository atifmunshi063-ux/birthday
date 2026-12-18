"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Send,
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  Reply,
  Check,
  CheckCheck,
  Paperclip,
  X,
  Volume2,
  Search,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  Download,
  AlertCircle,
  Sparkles,
  Smile,
  Lock,
} from "lucide-react";
import {
  ChatMessage,
  Participant,
  MediaAttachment,
} from "@/types/secretRoom";
import { romanticAudio } from "@/lib/audio";
import { encryptMediaBlob, decryptMediaBlobToUrl, cleanupSessionCrypto } from "@/lib/crypto/e2ee";

/* =========================================================================
   Decrypted Media Subcomponents (Memory-Safe Client-Side Web Crypto AES-GCM)
   ========================================================================= */

function DecryptedImage({
  attachment,
  className,
  alt,
}: {
  attachment: MediaAttachment;
  className?: string;
  alt?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!attachment.url) return;
      try {
        setLoading(true);
        if (attachment.isEncrypted && attachment.encryptionIv) {
          const res = await fetch(attachment.url);
          const blob = await res.blob();
          const mime = attachment.mimeType || "image/jpeg";
          const decryptedUrl = await decryptMediaBlobToUrl(blob, attachment.encryptionIv, mime);
          if (active) {
            setSrc(decryptedUrl);
            setError(false);
          }
        } else {
          if (active) {
            setSrc(attachment.url);
            setError(false);
          }
        }
      } catch (e) {
        console.error("Failed to decrypt image", e);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [attachment.url, attachment.encryptionIv, attachment.isEncrypted, attachment.mimeType]);

  if (loading) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-[#0D0515]/70 text-xs text-[#E8C77D] font-mono animate-pulse rounded-2xl border border-white/5">
        <span className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-[#E8C77D] animate-spin" />
          <span>Decrypting photo ✦...</span>
        </span>
      </div>
    );
  }

  if (error || !src) {
    return (
      <div className="flex h-36 w-full items-center justify-center bg-rose-950/30 text-xs text-rose-300 font-sans p-3 rounded-2xl border border-rose-500/20">
        <span>Protected media unavailable</span>
      </div>
    );
  }

  return <img src={src} alt={alt || "Photo attachment"} className={className} />;
}

function DecryptedAudio({
  attachment,
}: {
  attachment: MediaAttachment;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!attachment.url) return;
      try {
        setLoading(true);
        if (attachment.isEncrypted && attachment.encryptionIv) {
          const res = await fetch(attachment.url);
          const blob = await res.blob();
          const mime = attachment.mimeType || "audio/webm";
          const decryptedUrl = await decryptMediaBlobToUrl(blob, attachment.encryptionIv, mime);
          if (active) setSrc(decryptedUrl);
        } else {
          if (active) setSrc(attachment.url);
        }
      } catch (e) {
        console.error("Failed to decrypt audio", e);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [attachment.url, attachment.encryptionIv, attachment.isEncrypted, attachment.mimeType]);

  if (loading) {
    return (
      <div className="h-8 flex items-center gap-2 text-[10px] text-[#39DDE0] font-mono animate-pulse">
        <Sparkles className="h-3 w-3 animate-spin" />
        <span>Decrypting voice note...</span>
      </div>
    );
  }

  if (!src) {
    return <span className="text-[10px] text-rose-300 font-sans">Voice note unavailable</span>;
  }

  return (
    <audio
      src={src}
      controls
      className="h-8 w-full filter contrast-125 brightness-95"
      preload="auto"
    />
  );
}

function DecryptedVideo({
  attachment,
}: {
  attachment: MediaAttachment;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!attachment.url) return;
      try {
        setLoading(true);
        if (attachment.isEncrypted && attachment.encryptionIv) {
          const res = await fetch(attachment.url);
          const blob = await res.blob();
          const mime = attachment.mimeType || "video/mp4";
          const decryptedUrl = await decryptMediaBlobToUrl(blob, attachment.encryptionIv, mime);
          if (active) setSrc(decryptedUrl);
        } else {
          if (active) setSrc(attachment.url);
        }
      } catch (e) {
        console.error("Failed to decrypt video", e);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [attachment.url, attachment.encryptionIv, attachment.isEncrypted, attachment.mimeType]);

  if (loading) {
    return (
      <div className="h-44 w-full flex items-center justify-center text-xs text-[#39DDE0] font-mono animate-pulse bg-[#0D0515]/70 rounded-2xl border border-white/5">
        <span className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 animate-spin" />
          <span>Decrypting video...</span>
        </span>
      </div>
    );
  }

  if (!src) {
    return <div className="p-3 text-xs text-rose-300">Video unavailable</div>;
  }

  return <video src={src} controls className="w-full h-full rounded-2xl" />;
}

/* =========================================================================
   Date Formatter for Message Grouping Separators
   ========================================================================= */

function formatSeparatorDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isToday) return "Today";
  if (isYesterday) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

interface LiveChatProps {
  currentParticipant: Participant;
  messages: ChatMessage[];
  opponentTyping: boolean;
  opponentOnline: boolean;
  onSendMessage: (
    msg: Omit<ChatMessage, "id" | "timestamp" | "readBy">,
    clientMessageId?: string
  ) => void;
  onTyping: (isTyping: boolean) => void;
  onDeleteMessage: (messageId: string) => void;
  onReadMessages: (messageIds: string[]) => void;
  onViewOnceOpened?: (messageId: string) => void;
  onPhotoSaveRequest?: (messageId: string, mediaId: string) => void;
  onPhotoSaveDecision?: (
    messageId: string,
    mediaId: string,
    decision: "approved" | "declined"
  ) => void;
  onClearChat?: () => void;
}

export default function LiveChat({
  currentParticipant,
  messages,
  opponentTyping,
  opponentOnline,
  onSendMessage,
  onTyping,
  onDeleteMessage,
  onReadMessages,
  onViewOnceOpened,
  onPhotoSaveRequest,
  onPhotoSaveDecision,
  onClearChat,
}: LiveChatProps) {
  const opponent: Participant = currentParticipant === "Tanvir" ? "Subhana" : "Tanvir";

  const [inputText, setInputText] = useState("");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isViewOnceEnabled, setIsViewOnceEnabled] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Search in chat
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // View Once Viewer Modal State
  const [activeViewOnceMsg, setActiveViewOnceMsg] = useState<ChatMessage | null>(null);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (!searchQuery) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, opponentTyping, searchQuery]);

  // Read receipts tracking
  useEffect(() => {
    const unreadIds = messages
      .filter((m) => m.sender === opponent && (!m.readBy || !m.readBy.includes(currentParticipant)))
      .map((m) => m.id);

    if (unreadIds.length > 0) {
      onReadMessages(unreadIds);
    }
  }, [messages, opponent, currentParticipant, onReadMessages]);

  // Cleanup decrypted URLs on unmount
  useEffect(() => {
    return () => {
      cleanupSessionCrypto();
    };
  }, []);

  // Screenshot deterrence key listener when viewing View-Once photo
  useEffect(() => {
    if (!activeViewOnceMsg) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "PrintScreen" ||
        (e.metaKey && e.shiftKey && (e.key === "3" || e.key === "4" || e.key === "5"))
      ) {
        e.preventDefault();
        alert("Screenshots and screen capture are restricted for View Once private media.");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeViewOnceMsg]);

  // Typing debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    onTyping(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onTyping(false);
    }, 2000);
  };

  // File selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setFilePreview(objectUrl);
    setIsViewOnceEnabled(false);
  };

  const handleClearSelectedFile = () => {
    setSelectedFile(null);
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(null);
    setIsViewOnceEnabled(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Voice recording handlers (Explicit user action ONLY)
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      if (romanticAudio) romanticAudio.playButtonFeedback();
    } catch (err) {
      alert("Microphone permission is required to record a voice note.");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
  };

  const cancelRecording = () => {
    stopRecording();
    setAudioBlob(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setIsPlayingPreview(false);
  };

  const togglePlayAudioPreview = () => {
    if (!previewAudioRef.current) return;
    if (isPlayingPreview) {
      previewAudioRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      previewAudioRef.current.play();
      setIsPlayingPreview(true);
    }
  };

  // Send message with automatic client encryption
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedFile && !audioBlob) || isUploading) return;

    setIsUploading(true);
    const clientMessageId = `cmsg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    try {
      let attachment: MediaAttachment | undefined = undefined;

      if (selectedFile) {
        const encResult = await encryptMediaBlob(selectedFile);

        const formData = new FormData();
        formData.append("file", encResult.encryptedBlob, `enc-${selectedFile.name}`);
        formData.append("type", selectedFile.type.startsWith("image/") ? "image" : "video");
        formData.append(
          "mimeType",
          selectedFile.type || (selectedFile.type.startsWith("video/") ? "video/mp4" : "image/jpeg")
        );
        formData.append("sender", currentParticipant);
        formData.append("isEncrypted", "true");
        formData.append("encryptionIv", encResult.iv);
        formData.append("contentHash", encResult.contentHash);
        formData.append("isViewOnce", isViewOnceEnabled ? "true" : "false");
        formData.append("uploadId", clientMessageId);

        const res = await fetch("/api/multiplayer/media", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          attachment = data.attachment;
        }
      } else if (audioBlob) {
        const encVoice = await encryptMediaBlob(audioBlob);

        const formData = new FormData();
        formData.append("file", encVoice.encryptedBlob, `voice-${Date.now()}.webm`);
        formData.append("type", "voice");
        formData.append("mimeType", audioBlob.type || "audio/webm");
        formData.append("duration", String(recordingSeconds));
        formData.append("sender", currentParticipant);
        formData.append("isEncrypted", "true");
        formData.append("encryptionIv", encVoice.iv);
        formData.append("contentHash", encVoice.contentHash);
        formData.append("uploadId", clientMessageId);

        const res = await fetch("/api/multiplayer/media", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          attachment = data.attachment;
        }
      }

      const msgType = audioBlob
        ? "voice"
        : selectedFile?.type.startsWith("video/")
        ? "video"
        : selectedFile
        ? "image"
        : "text";

      onSendMessage(
        {
          sender: currentParticipant,
          receiver: opponent,
          content:
            inputText.trim() ||
            (audioBlob
              ? "Voice note 🎙️"
              : isViewOnceEnabled
              ? "View Once Photo 📷"
              : "Media attachment"),
          type: msgType,
          attachment,
          replyTo: replyingTo
            ? {
                id: replyingTo.id,
                sender: replyingTo.sender,
                content: replyingTo.content,
              }
            : undefined,
        },
        clientMessageId
      );

      // Cleanup
      setInputText("");
      handleClearSelectedFile();
      cancelRecording();
      setReplyingTo(null);
      onTyping(false);

      if (romanticAudio) romanticAudio.playButtonFeedback();
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsUploading(false);
    }
  };

  // View Once Photo Open Action
  const handleOpenViewOnce = (msg: ChatMessage) => {
    setActiveViewOnceMsg(msg);
  };

  const handleCloseViewOnce = () => {
    if (activeViewOnceMsg) {
      onViewOnceOpened?.(activeViewOnceMsg.id);
      setActiveViewOnceMsg(null);
    }
  };

  // Save permission request
  const handleRequestPhotoSave = (msg: ChatMessage) => {
    if (!msg.attachment?.mediaId) return;
    onPhotoSaveRequest?.(msg.id, msg.attachment.mediaId);
    if (romanticAudio) romanticAudio.playWhisperChime();
  };

  // Save permission decision
  const handleDecidePhotoSave = (
    msg: ChatMessage,
    decision: "approved" | "declined"
  ) => {
    if (!msg.attachment?.mediaId) return;
    onPhotoSaveDecision?.(msg.id, msg.attachment.mediaId, decision);
    if (romanticAudio) romanticAudio.playButtonFeedback();
  };

  // Save decrypted photo to local device
  const handleSaveDecryptedPhoto = async (attachment: MediaAttachment) => {
    try {
      let downloadUrl = attachment.url;
      if (attachment.isEncrypted && attachment.encryptionIv) {
        const res = await fetch(attachment.url);
        const blob = await res.blob();
        const mime = attachment.mimeType || "image/jpeg";
        downloadUrl = await decryptMediaBlobToUrl(blob, attachment.encryptionIv, mime);
      }
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = attachment.originalFilename || `sanctuary-photo-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (romanticAudio) romanticAudio.playWhisperChime();
    } catch (err) {
      console.error("Error saving decrypted photo:", err);
    }
  };

  // Filter messages by search term
  const displayedMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const q = searchQuery.toLowerCase();
    return messages.filter(
      (m) =>
        m.content.toLowerCase().includes(q) ||
        m.sender.toLowerCase().includes(q)
    );
  }, [messages, searchQuery]);

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#160B24]/95 via-[#10071A]/95 to-[#0A0310]/95 shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden">
      {/* =========================================================================
          CINEMATIC CHAT HEADER
          ========================================================================= */}
      <div className="relative z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#1A0B2E]/70 px-4 py-3 sm:px-6 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-3.5">
          {/* Opponent Avatar with Glowing Presence Ring */}
          <div className="relative">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-xl transition-all ${
                opponent === "Subhana"
                  ? "border-[#FF65A6]/50 bg-gradient-to-br from-[#3D142E] via-[#2A0C20] to-[#130B20] text-[#FF65A6] shadow-[0_0_20px_rgba(255,101,166,0.3)]"
                  : "border-[#39DDE0]/50 bg-gradient-to-br from-[#12313A] via-[#0E2027] to-[#130B20] text-[#39DDE0] shadow-[0_0_20px_rgba(57,221,224,0.3)]"
              }`}
            >
              {opponent === "Subhana" ? "👸" : "🤴"}
            </div>
            {/* Realtime Online Status Indicator */}
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#12071A] ${
                opponentOnline
                  ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                  : "bg-white/20"
              }`}
              title={opponentOnline ? `${opponent} is Online` : `${opponent} is Offline`}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-base sm:text-lg font-bold text-[#F4EDE1] tracking-wide">
                {opponent}
              </h3>
              <span
                className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded-full border ${
                  opponentOnline
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-white/10 bg-white/5 text-white/40"
                }`}
              >
                {opponentOnline ? "Online" : "Offline"}
              </span>
            </div>

            <p className="text-xs text-[#D5A1A9] font-sans flex items-center gap-1.5 mt-0.5">
              {opponentTyping ? (
                <span className="text-[#39DDE0] flex items-center gap-1.5 font-medium animate-pulse">
                  <span className="flex gap-1">
                    <span className="h-1 w-1 rounded-full bg-[#39DDE0] animate-bounce" />
                    <span className="h-1 w-1 rounded-full bg-[#39DDE0] animate-bounce [animation-delay:0.2s]" />
                    <span className="h-1 w-1 rounded-full bg-[#39DDE0] animate-bounce [animation-delay:0.4s]" />
                  </span>
                  <span>is typing a whisper...</span>
                </span>
              ) : (
                <span className="text-white/40 flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5 text-[#E8C77D]" />
                  <span>End-to-End Encrypted Private Sanctuary</span>
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Right Header Actions: Search & Clear Chat */}
        <div className="flex items-center gap-2">
          {onClearChat && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-500/30 bg-rose-950/40 text-rose-300 hover:text-white hover:border-rose-400 hover:bg-rose-900/60 transition-all text-xs font-sans cursor-pointer shadow-sm active:scale-95"
              title="Clear conversation"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px] font-medium tracking-wide">
                Clear Chat
              </span>
            </button>
          )}

          {isSearchOpen ? (
            <div className="flex items-center gap-1.5 bg-[#0B0410] border border-white/15 rounded-full px-3 py-1.5 text-xs animate-fade-in shadow-inner">
              <Search className="h-3.5 w-3.5 text-[#39DDE0]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                autoFocus
                className="bg-transparent text-xs text-[#F4EDE1] placeholder:text-white/30 focus:outline-none w-32 sm:w-44"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setIsSearchOpen(false);
                }}
                className="text-white/40 hover:text-white p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-[#39DDE0] hover:border-[#39DDE0]/50 hover:bg-white/10 transition-all cursor-pointer"
              title="Search conversation"
            >
              <Search className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* CLEAR CHAT CONFIRMATION MODAL */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-3xl border border-rose-500/40 bg-gradient-to-b from-[#240C1A] via-[#1A0B20] to-[#12071A] p-6 shadow-2xl text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
              <Trash2 className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-serif text-2xl font-bold text-[#F4EDE1]">Clear Conversation?</h4>
              <p className="text-xs font-sans text-[#D5A1A9] leading-relaxed">
                This will clear all messages in this private conversation for both Tanvir and Subhana.
              </p>
            </div>
            <div className="flex gap-2.5 justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-full border border-white/15 bg-white/5 text-xs text-white/70 hover:text-white hover:bg-white/10 transition-colors font-sans cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowClearConfirm(false);
                  onClearChat?.();
                  if (romanticAudio) romanticAudio.playWhisperChime();
                }}
                className="flex-1 px-4 py-2.5 rounded-full border border-rose-500/70 bg-rose-950/90 hover:bg-rose-900 text-xs text-rose-100 font-bold shadow-lg transition-all font-sans cursor-pointer active:scale-95"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MESSAGES TIMELINE WITH DATE SEPARATORS
          ========================================================================= */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-3.5 scroll-smooth">
        {displayedMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-3 my-auto opacity-70">
            <div className="h-16 w-16 rounded-3xl border border-white/10 bg-white/5 flex items-center justify-center text-3xl shadow-inner">
              ✨
            </div>
            <div className="space-y-1">
              <h4 className="font-serif text-xl text-[#F4EDE1] font-semibold">Your Private Sanctuary</h4>
              <p className="font-sans text-xs text-[#D5A1A9] max-w-xs mx-auto">
                No messages yet. Send a whisper, share a photo, or record a sweet voice note to begin tonight&apos;s story.
              </p>
            </div>
          </div>
        ) : (
          displayedMessages.map((msg, index) => {
            const isMine = msg.sender === currentParticipant;
            const isSystem = msg.sender === "System";

            // Determine if a date separator is needed
            const prevMsg = index > 0 ? displayedMessages[index - 1] : null;
            const showDateSeparator =
              !prevMsg ||
              formatSeparatorDate(msg.timestamp) !== formatSeparatorDate(prevMsg.timestamp);

            if (isSystem) {
              return (
                <React.Fragment key={msg.id}>
                  {showDateSeparator && (
                    <div className="flex items-center justify-center my-3 select-none">
                      <span className="px-3.5 py-0.5 rounded-full text-[10px] font-sans font-medium tracking-wide text-[#E8C77D]/90 bg-black/60 border border-white/[0.08] backdrop-blur-md shadow-sm">
                        {formatSeparatorDate(msg.timestamp)}
                      </span>
                    </div>
                  )}
                  <div className="text-center my-2">
                    <span className="inline-block text-[11px] font-serif italic text-[#E8C77D] bg-black/50 border border-[#E8C77D]/20 px-4 py-1 rounded-full shadow-sm">
                      {msg.content}
                    </span>
                  </div>
                </React.Fragment>
              );
            }

            // View Once Logic
            const isViewOnce = Boolean(msg.attachment?.isViewOnce);
            const hasBeenViewed =
              isViewOnce &&
              Boolean(msg.attachment?.viewOnceState?.openedBy?.includes(currentParticipant));
            const recipientHasOpened =
              isViewOnce &&
              Boolean(msg.attachment?.viewOnceState?.openedBy?.includes(opponent));

            return (
              <React.Fragment key={msg.id}>
                {showDateSeparator && (
                  <div className="flex items-center justify-center my-4 select-none">
                    <span className="px-3.5 py-1 rounded-full text-[11px] font-sans font-medium tracking-wide text-[#E8C77D]/90 bg-black/60 border border-white/[0.08] backdrop-blur-md shadow-sm">
                      {formatSeparatorDate(msg.timestamp)}
                    </span>
                  </div>
                )}

                <div
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"} group animate-fade-in relative`}
                >
                  {/* Reply Quote Badge if present */}
                  {msg.replyTo && (
                    <div
                      className={`text-[11px] font-sans mb-1 px-3 py-1 rounded-t-xl bg-black/40 border-t border-x border-white/10 text-white/70 max-w-xs truncate ${
                        isMine ? "mr-2" : "ml-2"
                      }`}
                    >
                      <span className="text-white/40">Replying to </span>
                      <strong className="text-[#E8C77D] font-medium">{msg.replyTo.sender}</strong>: &ldquo;
                      {msg.replyTo.content}&rdquo;
                    </div>
                  )}

                  {/* Main Message Bubble */}
                  <div
                    className={`relative max-w-[85%] sm:max-w-md md:max-w-lg p-3.5 sm:p-4 rounded-3xl border shadow-xl transition-all ${
                      isMine
                        ? "rounded-tr-xs border-[#39DDE0]/25 bg-gradient-to-br from-[#122B33]/90 via-[#0D1D23]/90 to-[#0A1318]/95 text-[#F4EDE1] shadow-[0_4px_24px_rgba(0,0,0,0.6)]"
                        : "rounded-tl-xs border-[#FF65A6]/25 bg-gradient-to-br from-[#2E0E25]/90 via-[#1E0919]/90 to-[#120510]/95 text-[#F4EDE1] shadow-[0_4px_24px_rgba(0,0,0,0.6)]"
                    }`}
                  >
                    {/* 1. VIEW ONCE PHOTO RENDERING */}
                    {msg.attachment && isViewOnce && (
                      <div className="mb-2.5">
                        {isMine ? (
                          /* Sender View Once Status Card */
                          <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/45 border border-[#FF65A6]/30 text-xs font-sans">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FF65A6] bg-[#FF65A6]/20 font-mono text-xs font-bold text-[#FF65A6] shadow-sm">
                              1
                            </span>
                            <div>
                              <span className="font-semibold text-[#F4EDE1] block">
                                View Once Photo
                              </span>
                              <span className="text-[10px] text-[#D5A1A9] flex items-center gap-1 mt-0.5">
                                {recipientHasOpened ? (
                                  <>
                                    <CheckCheck className="h-3 w-3 text-[#39DDE0]" />
                                    <span>Opened by {opponent}</span>
                                  </>
                                ) : (
                                  <>
                                    <Clock className="h-3 w-3 text-[#E8C77D]" />
                                    <span>Sent · Waiting for recipient</span>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                        ) : hasBeenViewed ? (
                          /* Recipient Viewed Once Expired Card */
                          <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/45 border border-white/10 text-xs font-sans opacity-70">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 font-mono text-xs font-bold text-white/40">
                              1
                            </span>
                            <div>
                              <span className="font-semibold text-white/60 block">
                                Photo · Opened
                              </span>
                              <span className="text-[10px] text-white/40 block mt-0.5">
                                Access expired · Permanently erased
                              </span>
                            </div>
                          </div>
                        ) : (
                          /* Recipient Unopened View Once Card */
                          <button
                            type="button"
                            onClick={() => handleOpenViewOnce(msg)}
                            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#FF65A6]/25 via-[#875BFF]/25 to-[#35132D]/90 border border-[#FF65A6]/60 text-xs font-sans hover:border-[#FF65A6] hover:scale-[1.01] active:scale-95 transition-all text-left w-full shadow-lg cursor-pointer"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FF65A6] to-[#875BFF] font-mono text-xs font-bold text-[#130B20] shadow">
                              1
                            </span>
                            <div>
                              <span className="font-bold text-[#FF65A6] block tracking-wide">
                                View Once Photo 📷
                              </span>
                              <span className="text-[10px] text-[#F4EDE1]/85 block mt-0.5">
                                Tap to view · Disappears after closing
                              </span>
                            </div>
                          </button>
                        )}
                      </div>
                    )}

                    {/* 2. NORMAL IMAGE ATTACHMENT RENDERING */}
                    {msg.attachment && msg.type === "image" && !isViewOnce && (
                      <div className="mb-2.5 space-y-2">
                        <div className="rounded-2xl overflow-hidden border border-white/10 max-h-72 bg-black/45">
                          <DecryptedImage
                            attachment={msg.attachment}
                            alt="Photo attachment"
                            className="w-full h-full object-cover select-none"
                          />
                        </div>

                        {/* NORMAL PHOTO SAVE PERMISSION CONTROLS */}
                        {!isMine ? (
                          <div>
                            {msg.attachment.savePermission?.status === "approved" ? (
                              <button
                                type="button"
                                onClick={() => handleSaveDecryptedPhoto(msg.attachment!)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-sans bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900 transition-colors shadow cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                <span>Save to Device</span>
                              </button>
                            ) : msg.attachment.savePermission?.status === "requested" ? (
                              <span className="inline-flex items-center gap-1.5 text-[10px] text-[#E8C77D] font-sans italic">
                                <Clock className="h-3 w-3" />
                                <span>Save permission requested from {opponent}...</span>
                              </span>
                            ) : msg.attachment.savePermission?.status === "declined" ? (
                              <span className="inline-flex items-center gap-1.5 text-[10px] text-rose-300 font-sans italic">
                                <X className="h-3 w-3" />
                                <span>Save permission declined by {opponent}</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRequestPhotoSave(msg)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-sans bg-[#1E0D2C] border border-[#875BFF]/40 text-[#D5A1A9] hover:text-[#F4EDE1] hover:border-[#39DDE0] transition-colors cursor-pointer"
                              >
                                <ShieldCheck className="h-3 w-3 text-[#39DDE0]" />
                                <span>Request Permission to Save</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          msg.attachment.savePermission?.status === "requested" && (
                            <div className="p-3 rounded-2xl bg-[#35132D] border border-[#FF65A6]/40 text-xs font-sans space-y-2 animate-fade-in">
                              <p className="text-[#F4EDE1] text-xs leading-tight">
                                <strong className="text-[#FF65A6]">{opponent}</strong> requested permission to save this photo.
                              </p>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDecidePhotoSave(msg, "approved")}
                                  className="px-3.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/50 text-xs font-bold hover:bg-emerald-900 transition-colors cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDecidePhotoSave(msg, "declined")}
                                  className="px-3 py-1 rounded-full bg-black/40 text-white/60 hover:text-white text-xs transition-colors cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* 3. VIDEO ATTACHMENT */}
                    {msg.attachment && msg.type === "video" && (
                      <div className="mb-2.5 rounded-2xl overflow-hidden border border-white/10 max-h-72 bg-black/60">
                        <DecryptedVideo attachment={msg.attachment} />
                      </div>
                    )}

                    {/* 4. VOICE NOTE ATTACHMENT */}
                    {msg.attachment && msg.type === "voice" && (
                      <div className="mb-2 p-3 rounded-2xl bg-black/45 border border-white/10 flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#875BFF] to-[#FF65A6] flex items-center justify-center text-white shadow shrink-0">
                          <Volume2 className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <DecryptedAudio attachment={msg.attachment} />
                          {msg.attachment.duration && (
                            <span className="text-[10px] font-mono text-[#D5A1A9] block mt-1">
                              Duration: {msg.attachment.duration}s
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Text Message Content */}
                    {msg.content && !isViewOnce && (
                      <p className="font-sans text-[13.5px] sm:text-[14px] leading-relaxed whitespace-pre-wrap break-words text-[#F4EDE1]">
                        {msg.content}
                      </p>
                    )}

                    {/* Metadata Row: Timestamp + Read Receipts */}
                    <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] text-white/45 font-sans">
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isMine && (
                        <span>
                          {msg.readBy && msg.readBy.includes(opponent) ? (
                            <span title="Read by recipient">
                              <CheckCheck className="h-3.5 w-3.5 text-[#39DDE0]" />
                            </span>
                          ) : (
                            <span title="Delivered">
                              <Check className="h-3.5 w-3.5 text-white/35" />
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Hover Controls: Reply / Delete */}
                  <div
                    className={`flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity text-xs ${
                      isMine ? "pr-2" : "pl-2"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingTo(msg);
                        inputRef.current?.focus();
                      }}
                      className="text-white/40 hover:text-[#39DDE0] p-1 transition-colors"
                      title="Reply to message"
                    >
                      <Reply className="h-3.5 w-3.5" />
                    </button>
                    {isMine && !msg.isDeleted && (
                      <button
                        type="button"
                        onClick={() => onDeleteMessage(msg.id)}
                        className="text-white/40 hover:text-rose-400 p-1 transition-colors"
                        title="Delete message"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}

        {opponentTyping && (
          <div className="flex items-center gap-2 text-xs text-[#39DDE0] font-sans pl-2 animate-fade-in">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#39DDE0] animate-bounce" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#39DDE0] animate-bounce [animation-delay:0.2s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#39DDE0] animate-bounce [animation-delay:0.4s]" />
            </span>
            <span>{opponent} is writing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* VIEW ONCE FULLSCREEN VIEWER MODAL WITH SCREENSHOT DETERRENCE */}
      {activeViewOnceMsg && activeViewOnceMsg.attachment && (
        <div
          role="dialog"
          aria-modal="true"
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/98 p-4 backdrop-blur-3xl animate-fade-in select-none"
        >
          {/* Subtle Watermark Overlay */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10 text-white font-mono text-3xl font-bold uppercase rotate-[-25deg]">
            Private · Tanvir &amp; Subhana
          </div>

          <div className="relative max-w-2xl w-full flex flex-col items-center space-y-4">
            {/* Top Close Bar */}
            <div className="flex items-center justify-between w-full border-b border-white/20 pb-3">
              <div className="flex items-center gap-2 text-xs font-sans text-[#FF65A6]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF65A6] text-[#130B20] font-mono font-bold text-xs">
                  1
                </span>
                <span className="font-semibold tracking-wide">View Once Photo · Access expires on close</span>
              </div>

              <button
                type="button"
                onClick={handleCloseViewOnce}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/20 bg-black/60 text-xs font-sans text-[#D5A1A9] hover:text-white hover:border-[#FF65A6] transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Protected Image Display (No download/save options) */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#FF65A6]/40 max-h-[75vh] w-full flex items-center justify-center bg-black/85 shadow-[0_0_60px_rgba(255,101,166,0.3)]">
              <DecryptedImage
                attachment={activeViewOnceMsg.attachment}
                alt="View once private media"
                className="max-h-[72vh] w-auto max-w-full object-contain pointer-events-none select-none"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-white/50 font-sans italic text-center">
              <AlertCircle className="h-3.5 w-3.5 text-[#E8C77D]" />
              <span>
                This photo cannot be saved or viewed a second time. Temporary viewing access will be permanently revoked upon closing.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FIXED BOTTOM MESSAGE COMPOSER
          ========================================================================= */}
      <div className="border-t border-white/[0.08] bg-[#12071A]/95 p-3.5 sm:p-4 sm:px-6 space-y-2.5 backdrop-blur-2xl shadow-[0_-15px_35px_rgba(0,0,0,0.5)] shrink-0">
        {/* Reply Quoted Preview Bar */}
        {replyingTo && (
          <div className="flex items-center justify-between bg-black/50 border-l-2 border-[#39DDE0] px-3.5 py-2 rounded-xl text-xs text-white/85 animate-fade-in">
            <span className="truncate">
              Replying to <strong className="text-[#39DDE0]">{replyingTo.sender}</strong>: &ldquo;
              {replyingTo.content}&rdquo;
            </span>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="text-white/40 hover:text-white p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Selected File Preview + View Once Toggle */}
        {selectedFile && filePreview && (
          <div className="flex items-center justify-between bg-black/65 border border-white/15 p-2.5 rounded-2xl animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl overflow-hidden border border-white/20 bg-black/40">
                <img src={filePreview} alt="Preview" className="h-full w-full object-cover" />
              </div>
              <div>
                <span className="text-xs text-[#F4EDE1] font-sans font-medium block truncate max-w-[180px] sm:max-w-xs">
                  {selectedFile.name}
                </span>
                <span className="text-[10px] text-white/40 font-mono">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>

              {/* VIEW ONCE TOGGLE BUTTON */}
              {selectedFile.type.startsWith("image/") && (
                <button
                  type="button"
                  onClick={() => setIsViewOnceEnabled(!isViewOnceEnabled)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${
                    isViewOnceEnabled
                      ? "border border-[#FF65A6] bg-[#FF65A6]/20 text-[#FF65A6] font-bold shadow-[0_0_15px_rgba(255,101,166,0.4)]"
                      : "border border-white/20 bg-black/40 text-white/60 hover:text-white"
                  }`}
                  title="Recipient can only open this photo once"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] border border-current font-bold">
                    1
                  </span>
                  <span>{isViewOnceEnabled ? "View Once: ON" : "View Once: OFF"}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleClearSelectedFile}
              className="text-white/60 hover:text-white p-1.5 rounded-full hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Voice Recording Draft / Active State */}
        {isRecording ? (
          <div className="flex items-center justify-between bg-rose-950/40 border border-rose-500/50 p-3 rounded-2xl animate-pulse">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-rose-500 animate-ping" />
              <span className="text-xs font-sans text-rose-200 font-medium">
                Recording Voice Whisper ({recordingSeconds}s)...
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={stopRecording}
                className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-1.5 rounded-full font-sans text-xs font-semibold cursor-pointer shadow"
              >
                <Square className="h-3 w-3" />
                <span>Stop</span>
              </button>
              <button
                type="button"
                onClick={cancelRecording}
                className="text-white/60 hover:text-white text-xs px-2.5 py-1.5 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : audioBlob && audioUrl ? (
          <div className="flex items-center justify-between bg-black/65 border border-white/15 p-2.5 rounded-2xl text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlayAudioPreview}
                className="h-8 w-8 rounded-full bg-[#875BFF] flex items-center justify-center text-white shadow hover:scale-105 active:scale-95 transition-all"
              >
                {isPlayingPreview ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <span className="font-mono text-[#E8C77D]">
                Voice Note Preview ({recordingSeconds}s)
              </span>
              <audio
                ref={previewAudioRef}
                src={audioUrl}
                onEnded={() => setIsPlayingPreview(false)}
                className="hidden"
              />
            </div>
            <button
              type="button"
              onClick={cancelRecording}
              className="text-white/60 hover:text-rose-400 p-1.5 rounded-full hover:bg-white/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* Input Controls Bar */}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 sm:gap-2.5">
          {/* File Picker Trigger */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#1A0B2E]/70 text-[#39DDE0] hover:border-[#39DDE0]/50 hover:bg-[#28133B] transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Attach photo or video"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          {/* Voice Record Trigger */}
          {!audioBlob && !isRecording && (
            <button
              type="button"
              onClick={startRecording}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#1A0B2E]/70 text-[#FF65A6] hover:border-[#FF65A6]/50 hover:bg-[#35132D] transition-all shadow-sm active:scale-95 cursor-pointer"
              title="Record voice note"
            >
              <Mic className="h-4 w-4" />
            </button>
          )}

          {/* Main Text Input */}
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={
              audioBlob ? "Add optional caption to voice note..." : "Write a sweet whisper..."
            }
            className="flex-1 rounded-2xl border border-white/10 bg-[#0B0410]/80 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm text-[#F4EDE1] placeholder:text-white/30 focus:border-[#39DDE0]/60 focus:outline-none focus:ring-1 focus:ring-[#39DDE0]/40 shadow-inner font-sans transition-all"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={(!inputText.trim() && !selectedFile && !audioBlob) || isUploading}
            className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border border-[#E8C77D]/60 bg-gradient-to-r from-[#875BFF] via-[#FF65A6] to-[#E8C77D] text-[#130B20] shadow-[0_0_20px_rgba(232,199,125,0.3)] disabled:opacity-30 disabled:hover:scale-100 hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold"
            title="Send"
          >
            <Send className="h-4 w-4 text-[#130B20]" />
          </button>
        </form>
      </div>
    </div>
  );
}
