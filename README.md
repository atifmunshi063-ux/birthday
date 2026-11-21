# A Little World Made for Subhana ❤️
### Premium Interactive Romantic Birthday Surprise Website

> **Crafted with eternal love and devotion by Tanvir for Subhana**  
> **Birthday Milestone: 19 December 2026** (Asia/Kolkata Timezone)  
> **Relationship Milestone: 19 May 2026** — *The Day Our Story Became Ours.*

---

## ✨ Features & Storyline Progression

0. **Cinematic Prologue Experience (Phase 3)**
   - Atmospheric deep burgundy fade-in with rising stardust.
   - An enchanted glowing rose emerges in the center.
   - Elegant progressive text reveals: *"A Little World Made Just For You"* $\to$ *"Subhana ❤️"*.
   - Includes a discreet *"Skip Intro"* and *"Replay Intro"* button.

1. **Section 01: Advanced 3D Password Unlock**
   - 3D golden padlock with realistic metallic gradients, glowing keyhole, and animated focus aura.
   - On unlock: Shackle springs open in 3D, golden radial shockwave expands outward, and a shower of stardust and rose petals cascades across the screen.
   - Full server-side verification via `bcryptjs`, signed JWT cookies (`jose`), and IP sliding-window rate limiting. Default password: `subhana1912`.

2. **Section 02: Cinematic Welcome Experience**
   - Fullscreen dramatic entrance with glowing luxury serif typography.
   - Display: *"To The Most Beautiful Part of My World... Happy Birthday, Subhana ❤️"*.
   - Smooth entrance transitions with call-to-action button *"Enter Your Birthday World"*.

3. **Section 03: Birthday Celebration Hero**
   - Large staggered word reveal: *"HAPPY BIRTHDAY, SUBHANA"*.
   - Real-time countdown to **19 December 2026, 00:00:00 IST** (`Asia/Kolkata`), never showing negative values.
   - **Interactive Birthday Cake**: Realistic flickering candle flames (`animate-flicker`), clicking blows out candles with realistic smoke curl and confetti; click again to re-light.
   - Seamless scroll-down indicator: *"Explore Memories ↓"*.

4. **Section 04: 3D Polaroid Photo Gallery**
   - Luxury editorial scrapbook with vintage Polaroid-style cards and gold washi-tape accents.
   - **Interactive 3D Mouse Tilt**: Cards tilt dynamically in 3D space following pointer movement on desktop.
   - Fullscreen lightbox with zoom controls, smooth transitions, previous/next controls, and touch swipe gestures.

5. **Section 05: Our Little Story Scrapbook**
   - Romantic timeline with an animated vertical golden vine connecting milestones.
   - Highlights the cherished turning point: *"19 May 2026 — The Day Our Story Became Ours."*

6. **Section 06: 3D Love Letter Experience 💌**
   - 3D realistic envelope with golden wax seal stamped *"T & S"*.
   - Clicking breaks the wax seal with an authentic sound effect, opens the flap in 3D, and pulls out aged parchment paper.
   - **Typewriter Ink Animation**: Words appear letter-by-letter with an ink cursor, with a *"Read Entire Letter"* instant skip button.
   - Signed: *"With All My Love, Tanvir ❤️"*.

7. **Section 07: Vintage Vinyl Music Experience 🎵**
   - Animated spinning vinyl record (33 RPM) with concentric grooves and gold center label *"Subhana's World • Tanvir"*.
   - Minimalist waveform visualizer dancing to the audio.
   - Built-in royalty-free Web Audio API acoustic piano melody + support for custom MP3 files.

8. **Section 08: Hidden Love Whispers 🌸✨**
   - 4 interactive discoverable secrets: 🌹 *The Mystical Rose*, ⭐ *The Midnight Star*, 📜 *The Driftwood Bottle*, and 🔐 *The Golden Love Lock*.
   - Real-time discovery counter and secret reveal modals.

9. **Section 09: Grand Finale — 3D Gift Box 🎁**
   - 3D perspective gift box with golden satin bow.
   - Clicking *"Open Your Gift"* unwraps the ribbon, lifts the lid in 3D, and triggers a multi-stage fireworks confetti explosion.
   - Glowing ruby heart ascends out of the box, revealing Tanvir's final emotional message and closing seal: *"Made With Love, Just For You."*

10. **Desktop Custom Romantic Cursor**
    - Elegant stardust & rose-gold trailing cursor for desktop pointer devices.
    - Zero interference with clicking (`pointer-events: none`). Automatically disabled on mobile touch devices.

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
