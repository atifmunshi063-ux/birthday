// Configurable Database for Secret Couple Challenge Room
// Can be customized, expanded, or modified without changing the game engine.

export type ChallengeCategory =
  | "romantic"
  | "blush"
  | "truth-dare"
  | "penguin"
  | "mystery";

export type ChallengeDifficulty = "Sweet" | "Playful" | "Heartfelt" | "Adventurous";

export interface CoupleChallenge {
  id: string;
  category: ChallengeCategory;
  name: string;
  description: string;
  difficulty: ChallengeDifficulty;
  rewardPoints: number;
  imageUrl?: string;
  isGolden?: boolean;
  type?: "truth" | "dare" | "reward" | "action";
  suggestedDurationSeconds?: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  requiredPoints?: number;
  requiredCompleted?: number;
  requiredCategory?: ChallengeCategory;
}

export const CATEGORY_DEFINITIONS: Record<
  ChallengeCategory,
  {
    name: string;
    subtitle: string;
    icon: string;
    color: string;
    bgGradient: string;
  }
> = {
  romantic: {
    name: "Romantic Challenges",
    subtitle: "Gentle whispers, poetic vows & tender touches",
    icon: "❤️",
    color: "#D5A1A9",
    bgGradient: "from-[#461426] via-[#210912] to-[#15060E]",
  },
  blush: {
    name: "Blush Challenges",
    subtitle: "Sweet compliments & questions that make cheeks rosy",
    icon: "😳",
    color: "#f472b6",
    bgGradient: "from-[#571932] via-[#2d0c1b] to-[#15060E]",
  },
  "truth-dare": {
    name: "Truth or Dare",
    subtitle: "Playful confessions & adorable couple antics",
    icon: "🎭",
    color: "#C6A56A",
    bgGradient: "from-[#3a2010] via-[#210912] to-[#15060E]",
  },
  penguin: {
    name: "Penguin Challenges",
    subtitle: "Tanvir & Subhana penguin antics & cuddle missions",
    icon: "🐧",
    color: "#67e8f9",
    bgGradient: "from-[#163040] via-[#101b24] to-[#15060E]",
  },
  mystery: {
    name: "Mystery Rewards",
    subtitle: "Exclusive golden tokens, coupons & surprise vouchers",
    icon: "🎁",
    color: "#E2C974",
    bgGradient: "from-[#4a3411] via-[#241708] to-[#15060E]",
  },
};

export const COUPLE_CHALLENGES: CoupleChallenge[] = [
  // --- 1. ROMANTIC CHALLENGES ❤️ ---
  {
    id: "rom-01",
    category: "romantic",
    name: "The Sixty-Second Gaze",
    description: "Look straight into each other's eyes for a full 60 seconds without speaking, breaking the gaze, or checking your phone. Let your smiles speak.",
    difficulty: "Sweet",
    rewardPoints: 100,
    suggestedDurationSeconds: 60,
  },
  {
    id: "rom-02",
    category: "romantic",
    name: "Poetic Forehead Kiss Vow",
    description: "Tanvir must place a gentle kiss on Subhana's forehead and whisper three genuine reasons why the world is brighter with her in it.",
    difficulty: "Heartfelt",
    rewardPoints: 120,
  },
  {
    id: "rom-03",
    category: "romantic",
    name: "Slow Dance to Our Melody",
    description: "Play Subhana's favorite romantic tune from the atelier soundtrack and slow dance together for one complete chorus, holding hands close.",
    difficulty: "Sweet",
    rewardPoints: 150,
    suggestedDurationSeconds: 60,
  },
  {
    id: "rom-04",
    category: "romantic",
    name: "The 19 May Reminiscence",
    description: "Take turns sharing the exact moment on 19 May 2026 when you realized this wasn't just a fleeting encounter, but a lifelong bond.",
    difficulty: "Heartfelt",
    rewardPoints: 140,
  },
  {
    id: "rom-05",
    category: "romantic",
    name: "Hand-in-Hand Heartbeat",
    description: "Place your right hand over his heart and his over yours. Close your eyes together for 30 seconds to feel the rhythm of two hearts beating as one.",
    difficulty: "Sweet",
    rewardPoints: 100,
    suggestedDurationSeconds: 30,
  },
  {
    id: "rom-06",
    category: "romantic",
    name: "The Midnight Stargaze Vow",
    description: "Whisper one secret hope you hold for your next year together, promising to protect each other's dreams through every storm.",
    difficulty: "Heartfelt",
    rewardPoints: 130,
  },

  // --- 2. BLUSH CHALLENGES 😳 ---
  {
    id: "blush-01",
    category: "blush",
    name: "The Unfiltered Compliment Shower",
    description: "Give three ultra-specific compliments about the other person's quirky habits, laugh, or facial expression that secretly melts your heart every time.",
    difficulty: "Playful",
    rewardPoints: 90,
  },
  {
    id: "blush-02",
    category: "blush",
    name: "Cheek-to-Cheek Butterfly Whisper",
    description: "Lean in close enough that your breath brushes their cheek, and whisper the nickname you only dare to call them when nobody else is in the room.",
    difficulty: "Playful",
    rewardPoints: 110,
  },
  {
    id: "blush-03",
    category: "blush",
    name: "The Cutest Flaw Confession",
    description: "Confess one little clumsy or silly thing the other person does that you secretly find completely irresistible and adorable.",
    difficulty: "Playful",
    rewardPoints: 100,
  },
  {
    id: "blush-04",
    category: "blush",
    name: "The 15-Second Sweet Stare",
    description: "Maintain a flirty, smiling stare without looking away while holding hands. First one to giggle and look away owes the other a sweet cuddle!",
    difficulty: "Playful",
    rewardPoints: 80,
    suggestedDurationSeconds: 15,
  },
  {
    id: "blush-05",
    category: "blush",
    name: "The Dramatic Love Vow",
    description: "Recite the most dramatically romantic movie line you know in a serious, theatrical tone while taking their hand in yours.",
    difficulty: "Adventurous",
    rewardPoints: 120,
  },
  {
    id: "blush-06",
    category: "blush",
    name: "The Soft Nose Boop",
    description: "Gently boop each other's noses while smiling, and say: 'You are officially the sweetest human in my universe.'",
    difficulty: "Sweet",
    rewardPoints: 70,
  },

  // --- 3. TRUTH OR DARE 🎭 ---
  {
    id: "td-01",
    category: "truth-dare",
    type: "truth",
    name: "Truth: The First Impression",
    description: "Be completely honest: What was the very first thought that raced through your mind the very first time you ever saw Subhana?",
    difficulty: "Heartfelt",
    rewardPoints: 100,
  },
  {
    id: "td-02",
    category: "truth-dare",
    type: "dare",
    name: "Dare: The 30-Second Back Rub",
    description: "Give your partner a gentle, relaxing 30-second shoulder massage to melt away all the fatigue of the week.",
    difficulty: "Playful",
    rewardPoints: 120,
    suggestedDurationSeconds: 30,
  },
  {
    id: "td-03",
    category: "truth-dare",
    type: "truth",
    name: "Truth: The Secret Song",
    description: "Which song or melody on your playlist instantly makes you think of the other person, even when you haven't talked for hours?",
    difficulty: "Sweet",
    rewardPoints: 80,
  },
  {
    id: "td-04",
    category: "truth-dare",
    type: "dare",
    name: "Dare: The Royal Princess Bow",
    description: "Tanvir must kneel on one knee, take Subhana's right hand with utmost courtly manners, kiss the back of her hand, and proclaim her Queen of the Atelier.",
    difficulty: "Adventurous",
    rewardPoints: 150,
  },
  {
    id: "td-05",
    category: "truth-dare",
    type: "truth",
    name: "Truth: The Butterfly Memory",
    description: "What was the single moment between you two that gave you the biggest flutter of butterflies in your stomach?",
    difficulty: "Heartfelt",
    rewardPoints: 110,
  },
  {
    id: "td-06",
    category: "truth-dare",
    type: "dare",
    name: "Dare: The Pinky Promise Vow",
    description: "Lock pinky fingers and make one solemn, funny, or sweet promise that you both commit to upholding for the entire coming month.",
    difficulty: "Sweet",
    rewardPoints: 90,
  },

  // --- 4. PENGUIN CHALLENGES 🐧 ---
  {
    id: "peng-01",
    category: "penguin",
    name: "The Antarctic Penguin Cuddle",
    description: "Tuck yourselves into the warmest blanket like two penguins weathering a winter blizzard, hugging tightly without letting go for 60 seconds.",
    difficulty: "Sweet",
    rewardPoints: 130,
    suggestedDurationSeconds: 60,
  },
  {
    id: "peng-02",
    category: "penguin",
    name: "The Pebble Exchange Ceremony",
    description: "In penguin tradition, penguins search the entire shore to find the smoothest pebble for their mate. Find a small keepsake in the room and present it as your love token.",
    difficulty: "Heartfelt",
    rewardPoints: 140,
  },
  {
    id: "peng-03",
    category: "penguin",
    name: "The Waddle Across the Room",
    description: "Stand side-by-side, hold hands tightly, and waddle together across the living room in full adorable penguin synchronized rhythm!",
    difficulty: "Playful",
    rewardPoints: 100,
  },
  {
    id: "peng-04",
    category: "penguin",
    name: "The Flipper High-Five",
    description: "Invent a secret 3-step 'penguin flipper handshake' featuring wing taps, a gentle nose boop, and a heart shape hand gesture at the end.",
    difficulty: "Playful",
    rewardPoints: 110,
  },
  {
    id: "peng-05",
    category: "penguin",
    name: "Tanvir's Bow Tie Adjustment",
    description: "Subhana gently fixes Tanvir's imaginary burgundy velvet bow tie while he kisses the top of her head in grateful devotion.",
    difficulty: "Sweet",
    rewardPoints: 90,
  },
  {
    id: "peng-06",
    category: "penguin",
    name: "The Cozy Winter Nuzzle",
    description: "Rest your chin on their shoulder and nuzzle your cheek against theirs while whispering: 'You are my warmest winter miracle.'",
    difficulty: "Sweet",
    rewardPoints: 120,
  },

  // --- 5. MYSTERY REWARDS 🎁 (Golden Cards) ---
  {
    id: "myst-01",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: Chef Tanvir's Private Dinner",
    description: "Redeemable anytime: Tanvir will cook, plate, and serve your favorite comfort meal or dessert by candlelight with full butler service.",
    difficulty: "Heartfelt",
    rewardPoints: 200,
  },
  {
    id: "myst-02",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: Lifetime Hug On Demand",
    description: "A permanent, non-expiring golden pass. Whenever Subhana presents this voucher, Tanvir must drop everything and provide a 3-minute warm embrace.",
    difficulty: "Sweet",
    rewardPoints: 200,
  },
  {
    id: "myst-03",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: Midnight Movie Night Czar",
    description: "Subhana holds full veto power to pick any movie, kdrama, or animation, complete with popcorn and favorite snacks prepared by Tanvir.",
    difficulty: "Playful",
    rewardPoints: 180,
  },
  {
    id: "myst-04",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: The 15-Minute Foot & Hand Spa",
    description: "Subhana reclines in luxury while Tanvir brings warm lotion and gives a soothing 15-minute hand and foot massage.",
    difficulty: "Sweet",
    rewardPoints: 220,
  },
  {
    id: "myst-05",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: One Wish Granted Without Question",
    description: "A golden master ticket: Subhana can ask Tanvir for any reasonable wish or spontaneous outing, and his answer must be an immediate 'Yes, my princess!'",
    difficulty: "Heartfelt",
    rewardPoints: 250,
  },
  {
    id: "myst-06",
    category: "mystery",
    isGolden: true,
    type: "reward",
    name: "Golden Voucher: Stargazing Date by the Quiet Lake",
    description: "An open invitation for a peaceful evening date under the night stars with warm cocoa, blankets, and quiet conversations about the future.",
    difficulty: "Adventurous",
    rewardPoints: 210,
  },
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: "first-spark",
    title: "First Spark",
    description: "Completed your very first couple challenge together",
    icon: "✨",
    requiredCompleted: 1,
  },
  {
    id: "heart-thief",
    title: "Heart Thief",
    description: "Accumulated over 300 romantic game points",
    icon: "💎",
    requiredPoints: 300,
  },
  {
    id: "blushing-angel",
    title: "Blushing Angel",
    description: "Conquered 3 Blush Challenges without turning too red",
    icon: "🌸",
    requiredCategory: "blush",
    requiredCompleted: 3,
  },
  {
    id: "penguin-master",
    title: "Penguin Cuddle Master",
    description: "Embraced 3 Antarctic Penguin Challenges with Tanvir",
    icon: "🐧",
    requiredCategory: "penguin",
    requiredCompleted: 3,
  },
  {
    id: "truth-seeker",
    title: "Truth & Vow Seeker",
    description: "Dared 3 Truth or Dare moments of pure courage",
    icon: "🎭",
    requiredCategory: "truth-dare",
    requiredCompleted: 3,
  },
  {
    id: "romance-royalty",
    title: "Romance Royalty",
    description: "Reached the grand pinnacle of 800+ Love Points",
    icon: "👑",
    requiredPoints: 800,
  },
];
