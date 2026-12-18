// Centralized Content Configuration for Subhana's Birthday Surprise Website
// All personal messages, dates, stories, photos, and settings can be easily edited here.

export interface TimelineEvent {
  id: string;
  year: string;
  dateStr?: string;
  tag: string;
  title: string;
  description: string;
  quote?: string;
  icon: "school" | "journey" | "heart" | "sparkles";
  accentColor?: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  date?: string;
  url: string;
  tag?: string;
  aspect?: "portrait" | "landscape" | "square";
  isPlaceholder?: boolean;
}

export interface HiddenMessage {
  id: string;
  triggerName: string;
  triggerHint: string;
  icon: "rose" | "star" | "bottle" | "lock";
  title: string;
  message: string;
  subtitle: string;
}

export const SITE_CONFIG = {
  names: {
    recipient: "Subhana",
    sender: "Tanvir",
    fullNameRecipient: "Subhana",
    nicknames: ["My Beautiful Girl", "My Angel", "My World", "My Heart"],
  },

  dates: {
    // Subhana's birthday in ISO 8601 with Asia/Kolkata timezone offset (+05:30)
    birthdayTarget: "2026-12-19T00:00:00+05:30",
    timezone: "Asia/Kolkata",
    relationshipStart: "2026-05-19",
    relationshipMilestoneText: "19 May 2026 — The Day Our Story Became Ours.",
  },

  meta: {
    title: "A Little World Made for Subhana ❤️",
    description: "A private romantic birthday surprise crafted with endless love by Tanvir for Subhana.",
  },

  passwordProtection: {
    // Default secret password if not specified via environment variable SURPRISE_PASSWORD
    defaultPassword: "subhana1912",
    hint: "A secret combination of your beautiful name and special date (Hint: your name + 1912)",
    welcomeMessage: "A Little Surprise Awaits You, Subhana...",
    welcomeSubtitle: "Someone special has created a little world just for you.",
    inputPlaceholder: "Enter your secret password",
    unlockButtonText: "Unlock Your Surprise ❤️",
  },

  welcomeSection: {
    preTitle: "A Private Sanctuary For Two",
    mainHeading: "To The Most Beautiful Part of My World",
    birthdayGreeting: "Happy Birthday, Subhana ❤️",
    supportingText: "Today is all about you, your smile, your happiness, and all the beautiful things you deserve.",
    enterButtonText: "Enter Your Birthday World",
  },

  celebrationSection: {
    mainHeading: "Happy Birthday, My Beautiful Subhana!",
    cakeSubtitle: "Make a wish and blow out the candles, my love!",
    birthdayWishPrompt: "Click the candles to blow them out with a wish ✨",
    blownWishText: "May every single wish your heart whispers today come true! ❤️",
    countdownTitle: "Counting Down to Your Special Day",
    celebrationArrivalText: "Today is the day! The universe rejoices because on this day, someone truly wonderful was born.",
  },

  timeline: [
    {
      id: "jnv-years",
      year: "The Foundation",
      tag: "Memories & Growth",
      title: "Subhana's Journey at JNV",
      description:
        "The cherished years at Jawahar Navodaya Vidyalaya, where your sharp intellect, gentle kindness, and warm spirit blossomed. Those halls witnessed the shaping of the extraordinary, resilient woman you are today.",
      quote: "Every step you took back then was quietly leading you toward all the beauty that awaits in your future.",
      icon: "school",
      accentColor: "#fb7185",
    },
    {
      id: "ava-chapter",
      year: "2025",
      tag: "A New Chapter",
      title: "Joining AVA — Stepping Into Tomorrow",
      description:
        "In 2025, you embraced an exciting new horizon at AVA. Watching you chase your aspirations with grace, dedication, and that unmistakable spark in your eyes filled my heart with so much pride.",
      quote: "Your courage to grow and pursue greatness inspires me every single day.",
      icon: "journey",
      accentColor: "#e2c974",
    },
    {
      id: "relationship-start",
      year: "19 May 2026",
      dateStr: "19 May 2026",
      tag: "Our Eternal Milestone",
      title: "The Day Our Story Became Ours",
      description:
        "On 19 May 2026, two lives intertwined into one shared melody. The day our quiet glances and gentle prayers found their home in each other. From that day onward, every sunset felt warmer, and every tomorrow looked brighter.",
      quote: "19 May 2026 — The Day Our Story Became Ours. The sweetest chapter of my life began right here.",
      icon: "heart",
      accentColor: "#f43f5e",
    },
    {
      id: "birthday-celebration",
      year: "19 December 2026",
      dateStr: "19 December 2026",
      tag: "Your Golden Day",
      title: "Celebrating You — My Favorite Day of the Year",
      description:
        "Today, the whole world may see just another winter day, but for me, it is the sacred anniversary of when the most radiant light stepped into existence. Happy Birthday to the girl who owns my heart completely.",
      quote: "You don't just exist in my world; you make my world whole.",
      icon: "sparkles",
      accentColor: "#f43f5e",
    },
  ] as TimelineEvent[],

  gallery: {
    title: "Moments & Memories of You",
    subtitle: "A gallery of grace, laughter, and timeless beauty.",
    emptyNotice: "Personal photos can be added anytime in the gallery folder. For now, enjoy these hand-drawn romantic memories created for you.",
    photos: [
      {
        id: "moment-1",
        title: "Grace & Radiance",
        caption: "Your smile has this gentle, effortless way of bringing calm to the stormiest days.",
        date: "Cherished Moment",
        url: "/photos/tanvir-subhana-1.jpg",
        tag: "Us",
        aspect: "landscape",
        isPlaceholder: false,
      },
      {
        id: "moment-2",
        title: "Golden Hour Glow",
        caption: "The sunlight itself seems to pause whenever you laugh.",
        date: "Sweet Memory",
        url: "/photos/subhana-2.jpg",
        tag: "Warmth",
        aspect: "landscape",
        isPlaceholder: false,
      },
      {
        id: "moment-3",
        title: "The Day It Began",
        caption: "19 May 2026 — Remembering the moment that changed everything for the better.",
        date: "19 May 2026",
        url: "/photos/tanvir-subhana-3.jpg",
        tag: "Milestone",
        aspect: "portrait",
        isPlaceholder: false,
      },
      {
        id: "moment-4",
        title: "Elegance in Simplicity",
        caption: "You are poetry written in kindness, empathy, and sheer beauty.",
        date: "Timeless",
        url: "/photos/tanvir-subhana-4.jpg",
        tag: "Elegance",
        aspect: "portrait",
        isPlaceholder: false,
      },
      {
        id: "moment-5",
        title: "Stars in Your Eyes",
        caption: "Looking at you reminds me that miracles really do happen.",
        date: "Dreams",
        url: "/photos/tanvir-subhana-5.jpg",
        tag: "Starlight",
        aspect: "landscape",
        isPlaceholder: false,
      },
      {
        id: "moment-6",
        title: "Forever Beside You",
        caption: "Every tomorrow with you is a gift I will never take for granted.",
        date: "Always",
        url: "/photos/tanvir-subhana-6.jpg",
        tag: "Forever",
        aspect: "portrait",
        isPlaceholder: false,
      },
    ] as GalleryPhoto[],
  },

  loveLetter: {
    envelopeTitle: "A Handwritten Note For My Subhana",
    envelopeSubtitle: "Tap the wax seal to unfold what my heart has been holding for you...",
    salutation: "My Dearest Subhana,",
    paragraphs: [
      "Happy Birthday, my love.",
      "As I sit down to write this, I find myself searching for words that are grand enough to match what you mean to me, yet simple enough to capture the genuine truth of my heart. The truth is, ever since you walked into my life, everything has felt softer, brighter, and filled with a peace I had never known before.",
      "Watching your journey — from the determination you built during your days at JNV to the courage with which you stepped into AVA in 2025 — has filled me with an admiration I cannot put into words. You carry an uncommon strength wrapped in the gentlest soul.",
      "And then came 19 May 2026. The day our story truly became ours. That day will forever remain etched in my soul as the turning point of my life, the moment two hearts agreed to walk this world together, hand in hand, through every season.",
      "On this 19th of December, my only wish is for your absolute happiness. I pray that your year ahead overflows with triumphs, that every dream you secretly harbor unfolds into reality, and that your heart never forgets how fiercely, tenderly, and endlessly you are loved.",
      "Thank you for being you. Thank you for choosing me. Happy Birthday, Subhana.",
    ],
    closing: "With All My Love,",
    signature: "Tanvir ❤️",
    date: "19 December 2026",
  },

  hiddenMessages: [
    {
      id: "blooming-rose",
      triggerName: "The Mystical Rose",
      triggerHint: "Tap to watch the crimson rose bloom",
      icon: "rose",
      title: "A Whisper in the Rose Garden 🌹",
      subtitle: "For the girl whose scent is sweeter than any petal",
      message:
        "If every flower in the universe was placed side by side, not a single one could rival the warmth in your eyes. You don't just bloom; you bring life to everything around you.",
    },
    {
      id: "wishing-star",
      triggerName: "The Midnight Star",
      triggerHint: "Tap the brightest star in the sky",
      icon: "star",
      title: "A Wish Written in the Heavens ⭐",
      subtitle: "My eternal wish upon the night sky",
      message:
        "Every time I look up at the starry sky, I never have to make a wish anymore. The universe already gave me its finest masterpiece the day I found you.",
    },
    {
      id: "driftwood-bottle",
      triggerName: "The Glass Bottle",
      triggerHint: "Retrieve the letter drifting on quiet waters",
      icon: "bottle",
      title: "A Message Carried Across Time 📜",
      subtitle: "A secret floating in the ocean of my thoughts",
      message:
        "If I could give you only one gift in this lifetime, I would give you the ability to see yourself through my eyes. Only then would you realize just how priceless, how stunning, and how irreplaceable you truly are.",
    },
    {
      id: "eternal-lock",
      triggerName: "The Golden Love Lock",
      triggerHint: "Turn the key in the golden lock",
      icon: "lock",
      title: "An Unbreakable Vow 🔐",
      subtitle: "Our eternal promise sealed forever",
      message:
        "19 May 2026 wasn't just a date; it was an unspoken promise that no matter where life leads us, my hands will always reach for yours, and my heart will always beat for your smile.",
    },
  ] as HiddenMessage[],

  music: {
    trackTitle: "A Melody of Soft Rain & Roses",
    artist: "Crafted for Subhana",
    audioSrc: "/music/romantic-melody.mp3", // Fallback to synthetic romantic piano if file absent
    emptyMessage: "Playing custom romantic piano chime synthesizer created for Subhana's birthday.",
  },

  finalGift: {
    sectionHeading: "One Last Little Surprise...",
    sectionSubtitle: "Something special is waiting inside this box, just for your eyes.",
    buttonText: "Open Your Gift 🎁",
    openedHeading: "You Are My Greatest Blessing ❤️",
    messageBody: [
      "Happy Birthday, Subhana.",
      "No matter how many beautiful days life brings, I hope today reminds you how deeply special you are.",
      "Keep smiling, keep shining, and never forget how much you mean to me.",
      "You deserve all the happiness in the world.",
    ],
    signoff: "Forever With Love,",
    senderName: "Tanvir ❤️",
    closingCard: "Made With Love, Just For You.",
    closingSubtitle: "A Little World Made for Subhana • 19 December 2026",
  },
};
