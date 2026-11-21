# A Little World Made for Subhana ❤️
### Premium Interactive Romantic Birthday Surprise Website

> **Crafted with eternal love and devotion by Tanvir for Subhana**  
> **Birthday Milestone: 19 December 2026** (Asia/Kolkata Timezone)  
> **Relationship Milestone: 19 May 2026** — *The Day Our Story Became Ours.*

---

## ✨ Features & Storyline Progression

1. **Section 01: Secret Password Entrance**
   - Deep burgundy starry atmosphere with floating rose petals.
   - 3D golden padlock that smoothly opens upon entering the secret key.
   - **True Server-Side Security**: Credentials verified on the server via `bcryptjs` and signed HTTP-only JWT cookies (`jose`), sliding window rate limiting (5 attempts / 15-min lockout), and zero plaintext secrets in client code.
   - Default secret password: `subhana1912` (configurable via `.env`).

2. **Section 02: Cinematic Welcome Experience**
   - Fullscreen dramatic entrance with glowing luxury serif typography.
   - Display: *"To The Most Beautiful Part of My World... Happy Birthday, Subhana ❤️"*.
   - Smooth entrance transitions with call-to-action button *"Enter Your Birthday World"*.

3. **Section 03: Birthday Celebration Hero**
   - Live real-time countdown to **19 December 2026, 00:00:00 IST** (Asia/Kolkata).
   - Never displays negative values (safely clamps at 0).
   - Replaced by a grand birthday celebration message when the date arrives.
   - Interactive preview mode toggle allows experiencing both the countdown and the celebration blowout anytime.
   - **Interactive Birthday Cake**: Click the candles to make a wish and blow them out with a realistic smoke effect and confetti explosion; click again to re-light!

4. **Section 04: Beautiful Memory & Photo Gallery**
   - Responsive masonry/grid supporting different aspect ratios (portrait, landscape, square).
   - High-resolution romantic decorative placeholder vector art with poetic captions and golden frames.
   - Fullscreen interactive lightbox with Previous/Next controls, keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`), and mobile touch swipe gestures.
   - Easy drop-in architecture for adding personal photos in `/public/photos/`.

5. **Section 05: Our Little Story Timeline ❤️**
   - Romantic scrapbook journal with wax seals and golden vines.
   - Authentic confirmed milestones:
     - *Subhana's Journey at JNV* — The formative years of intellect and grace.
     - *Joining AVA in 2025* — Stepping courageously into a new horizon.
     - *19 May 2026 — The Day Our Story Became Ours* — The cherished turning point when two hearts became one.
     - *19 December 2026* — Celebrating You: My Favorite Day of the Year.
   - Strictly positive, respectful, and emotional storytelling.

6. **Section 06: A Letter From Tanvir 💌**
   - Interactive 3D vintage envelope with an ornate wax seal stamped *"T & S"*.
   - Clicking unfolds aged parchment paper with authentic handwritten typography (*Dancing Script*).
   - Original, deeply romantic and emotional birthday letter thanking Subhana for existing, expressing sincere love, and wishing her boundless happiness.
   - Signed: *"With All My Love, Tanvir ❤️"*.
   - Fully customizable in `src/config/content.ts`.

7. **Section 07: Music Experience 🎵**
   - Docked floating luxury music controller with real-time audio wave visualizer.
   - Play/pause toggle, volume slider, mute control, and track information.
   - **Royalty-free Web Audio API acoustic piano synthesizer** provides a soothing romantic melody out of the box with zero external copyright dependencies.
   - Supports custom MP3 files placed into `/public/music/` or remote audio URLs.
   - Strictly respects browser autoplay policies (starts only upon user interaction).

8. **Section 08: Hidden Love Whispers 🌸✨**
   - 4 interactive discoverable treasures:
     - 🌹 *The Mystical Rose*
     - ⭐ *The Midnight Star*
     - 📜 *The Driftwood Bottle*
     - 🔐 *The Golden Love Lock*
   - Interactive modal reveals with golden stardust and secret messages.
   - Tracks discovery progress (e.g., *"4 of 4 Secrets Unlocked"*).

9. **Section 09: Final Surprise Gift 🎁**
   - 3D gift box with glowing golden satin ribbon and bow.
   - *"Open Your Gift"* trigger explodes with dual confetti cannons, floating rose petals, and an ascending glowing ruby heart.
   - Grand closing card: *"Made With Love, Just For You. A Little World Made for Subhana • 19 December 2026"*.

---

## 🛠️ Technology Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with custom Romantic Rose & Champagne Gold palette
- **Typography**: Google Fonts via `next/font/google` (`Playfair Display`, `Cormorant Garamond`, `Inter`, `Dancing Script`)
- **Animation**: `canvas-confetti`, physics-based Canvas petals & embers, custom CSS 3D transforms
- **Audio**: Web Audio API Procedural Synthesizer + HTMLAudioElement
- **Security**: `bcryptjs` password hashing, `jose` JWT cookies (`HttpOnly`, `SameSite=Lax`, `Secure`), sliding-window IP rate limiting

---

## 🚀 Quick Start & Installation

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy the example file to `.env.local`:
```bash
cp .env.example .env.local
```

### 3. Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production
```bash
npm run build
npm run start
```

---

## ⚙️ Configuration & Customization Guide

All personal messages, dates, names, timeline events, and gallery items are centrally located in:
👉 `src/config/content.ts`

### 🔑 1. Changing the Secret Password
You can change the password in either of two ways:
1. **Via Environment Variable (`.env.local`)**:
   ```env
   SURPRISE_PASSWORD="YourNewSecretPasswordHere"
   ```
2. **Via Centralized Config (`src/config/content.ts`)**:
   Edit `SITE_CONFIG.passwordProtection.defaultPassword` and `hint`.

### 📸 2. Adding Personal Photographs
1. Save your photos into `/public/photos/` (e.g. `subhana1.jpg`, `subhana2.jpg`).
2. Open `src/config/content.ts` and update the `SITE_CONFIG.gallery.photos` array:
   ```ts
   {
     id: "photo-1",
     title: "Your Special Moment Title",
     caption: "A sweet memory of you two...",
     date: "Summer 2026",
     url: "/photos/subhana1.jpg",
     tag: "Cherished",
     aspect: "portrait",
   }
   ```
The gallery automatically formats into an elegant masonry grid with full lightbox support!

### 💌 3. Customizing Tanvir's Letter
Open `src/config/content.ts` and edit `SITE_CONFIG.loveLetter`:
```ts
loveLetter: {
  salutation: "My Dearest Subhana,",
  paragraphs: [
    "Your personalized words here...",
    "Every paragraph will appear with beautiful handwritten calligraphy...",
  ],
  closing: "With All My Love,",
  signature: "Tanvir ❤️",
  date: "19 December 2026",
}
```

### 🎵 4. Adding Background Music
1. Place any MP3 audio file into `/public/music/romantic-melody.mp3`.
2. Update the track title and artist in `src/config/content.ts` under `SITE_CONFIG.music`.
3. If no MP3 is provided, the website automatically plays the built-in soothing Web Audio piano melody.

---

## 🔒 Security Architecture
- **No Client-Side Passwords**: The password is never delivered in JavaScript client bundles.
- **Bcrypt Hash Verification**: Password comparisons run server-side in `/api/auth/login`.
- **Brute Force Protection**: IP rate limiting locks out attackers for 15 minutes after 5 consecutive incorrect attempts.
- **Secure Session Cookies**: Uses cryptographically signed JWTs stored in `HttpOnly`, `SameSite=Lax`, and `Secure` cookies.
- **Protected Content API**: Private story details, letter text, and hidden whispers are served through `/api/content`, returning `401 Unauthorized` without a valid session.

---

## 🚢 Deployment Guide

### Deploying to Vercel (Recommended)
1. Push this repository to GitHub or GitLab.
2. Import the project into [Vercel](https://vercel.com).
3. Under **Environment Variables**, set:
   - `SURPRISE_PASSWORD`: Your secret password
   - `SESSION_SECRET`: A random 32+ character string
4. Click **Deploy**. Your surprise will be live with full SSL and global CDN!

### Deploying with Docker / Node
```bash
npm run build
npm run start -- -p 3000
```

---

*Made with love for Subhana's 2026 Birthday.*
