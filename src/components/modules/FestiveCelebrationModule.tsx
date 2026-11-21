"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Heart, Sparkles, Star, Mail, X, Gift } from "lucide-react";
import confetti from "canvas-confetti";
import { romanticAudio } from "@/lib/audio";
import "./festive-animation.css";

export default function FestiveCelebrationModule({
  onClose,
  isModal = false,
}: {
  onClose?: () => void;
  isModal?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [typedDate, setTypedDate] = useState("");
  const [typedContent, setTypedContent] = useState("");
  const [isDateDone, setIsDateDone] = useState(false);

  const fullDate = "19 December 2026";
  const letterMessage =
    "To My Dearest Subhana 💕: You are the most radiant, wonderful person in my world. On this special 19th of December, I wish you endless happiness, beautiful dreams, and a lifetime of shared laughter. May your smile never fade. Happy Birthday, my love! With all my heart, Tanvir ❤️";

  // Date typing effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullDate.length) {
        setTypedDate(fullDate.slice(0, index));
        index++;
      } else {
        setIsDateDone(true);
        clearInterval(interval);
      }
    }, 90);

    return () => clearInterval(interval);
  }, []);

  // Letter typing effect when opened
  useEffect(() => {
    if (!isLetterOpen) {
      setTypedContent("");
      return;
    }

    let index = 0;
    const interval = setInterval(() => {
      if (index <= letterMessage.length) {
        setTypedContent(letterMessage.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 25);

    return () => clearInterval(interval);
  }, [isLetterOpen]);

  const handleOpenLetter = () => {
    setIsLetterOpen(true);
    if (romanticAudio) {
      romanticAudio.playWaxSealSound();
    }
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#e11d48", "#C6A56A", "#fff", "#fb7185"],
    });
  };

  const handleCloseLetter = () => {
    setIsLetterOpen(false);
  };

  // Floating heart cursor effect inside this module
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    if (Math.random() > 0.4) return; // throttle for elegance

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const heart = document.createElement("span");
    heart.className = "festive-heart-particle";
    heart.innerHTML = "♥";
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.color = ["#ff3366", "#C6A56A", "#ff6699", "#fb7185"][Math.floor(Math.random() * 4)];
    containerRef.current.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 1000);
  };

  const orbitChars = "HAPPY·BIRTHDAY·SUBHANA·".split("");

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`festive-anim-container ${
        isModal
          ? "fixed inset-0 z-50 h-screen w-screen"
          : "relative h-[650px] sm:h-[750px] w-full rounded-3xl border border-[#C6A56A]/40 shadow-2xl"
      }`}
      role="region"
      aria-label="Festive Birthday Celebration and Mailbox for Subhana"
    >
      {/* Hanging Bunting Flags */}
      <div className="flag-birthday">
        <Image
          src="/gift-animation/1.png"
          alt="Festive Bunting"
          width={320}
          height={80}
          className="flag-left"
          priority
        />
        <Image
          src="/gift-animation/1.png"
          alt="Festive Bunting"
          width={320}
          height={80}
          className="flag-right"
          priority
        />
      </div>

      {/* Main Content Area */}
      <div className="festive-content">
        {/* Left Column: Bouncy Typography & Hat */}
        <div className="festive-left">
          <div className="festive-title">
            <div className="happy-row">
              {"HAPPY".split("").map((char, i) => (
                <span key={i} style={{ ["--t" as any]: `${0.1 + i * 0.08}s` }}>
                  {char}
                </span>
              ))}
            </div>

            <div className="birthday-row">
              {"BIRTHDAY".split("").map((char, i) => (
                <span key={i} style={{ ["--t" as any]: `${0.6 + i * 0.08}s` }}>
                  {char}
                </span>
              ))}
            </div>

            {/* Birthday Party Hat */}
            <div className="festive-hat">
              <Image
                src="/gift-animation/hat.png"
                alt="Birthday Hat"
                width={120}
                height={120}
                className="drop-shadow-xl"
              />
            </div>
          </div>

          {/* Typing Date of Birth */}
          <div className="date-of-birth">
            {isDateDone && <Star className="h-4 w-4 fill-[#C6A56A] text-[#C6A56A]" />}
            <span>{typedDate || "19 December 2026"}</span>
            {isDateDone && <Star className="h-4 w-4 fill-[#C6A56A] text-[#C6A56A]" />}
          </div>

          {/* Button to Open Letter */}
          <div className="btn-letter-wrap">
            <button onClick={handleOpenLetter} className="btn-letter">
              <Mail className="h-5 w-5" />
              <span>Click to Open Subhana&apos;s Letter</span>
              <Heart className="h-4 w-4 fill-white animate-pulse" />
            </button>
          </div>
        </div>

        {/* Right Column: Account Box / Balloons / Orbit Text */}
        <div className="festive-right">
          <div className="account-box">
            {/* Floating Balloons */}
            <div className="balloon-one">
              <Image
                src="/gift-animation/balloon1.png"
                alt="Balloon"
                width={80}
                height={100}
                className="drop-shadow-lg"
              />
            </div>
            <div className="balloon-two">
              <Image
                src="/gift-animation/balloon2.png"
                alt="Balloon"
                width={80}
                height={100}
                className="drop-shadow-lg"
              />
            </div>

            {/* Orbiting text circle */}
            <div className="orbit-circle">
              <div className="orbit-text">
                {orbitChars.map((char, idx) => {
                  const angle = (idx / orbitChars.length) * 360;
                  return (
                    <span
                      key={idx}
                      style={{
                        transform: `rotate(${angle}deg) translateY(-95px)`,
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Profile Avatar Frame */}
            <div className="account-image">
              <Image
                src="/gift-animation/img.png"
                alt="Subhana"
                fill
                className="object-cover"
              />
            </div>

            {/* Account Name */}
            <div className="account-name">
              <Heart className="h-4 w-4 fill-[#e11d48] text-[#e11d48]" />
              <span>Subhana</span>
              <Heart className="h-4 w-4 fill-[#e11d48] text-[#e11d48]" />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Letter Modal */}
      {isLetterOpen && (
        <div className="letter-box-overlay" onClick={handleCloseLetter}>
          <div
            className="letter-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleCloseLetter}
              className="letter-close-btn"
              aria-label="Close letter"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="letter-body">
              <div className="letter-left-media">
                <Image
                  src="/gift-animation/mewmew.gif"
                  alt="Cute Kitten with Love"
                  width={90}
                  height={90}
                  unoptimized
                />
                <Image
                  src="/gift-animation/heart.png"
                  alt="Heart sticker"
                  width={30}
                  height={30}
                  className="animate-bounce"
                />
              </div>

              <div className="letter-right-text">
                <h3 className="font-serif text-2xl font-bold text-[#be123c] mb-2">
                  To My Beloved Subhana 💕
                </h3>
                <p className="letter-typing-text">
                  {typedContent}
                  {typedContent.length < letterMessage.length && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-[#be123c] animate-pulse" />
                  )}
                </p>

                <div className="letter-signature">Tanvir ❤️</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Close button if in modal view */}
      {isModal && onClose && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A56A]/60 bg-[#15060E]/80 text-[#F4EDE1] shadow-2xl backdrop-blur-md transition-colors hover:bg-[#461426]"
          aria-label="Close festive animation"
        >
          ✕
        </button>
      )}
    </div>
  );
}