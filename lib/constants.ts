import { GameMode } from "@/types";

// Hardcoded BTC address for now - replace with actual address
export const BTC_ADDRESS = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";

// House wallet address for receiving bets (replace with actual house wallet)
export const HOUSE_BTC_ADDRESS = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";

// Demo mode starting balance (in satoshis)
export const DEMO_STARTING_BALANCE = 10000000; // 0.1 BTC

// Bonus credit for Discord verification (in satoshis)
export const VERIFICATION_BONUS = 10000; // 0.0001 BTC ($10 equivalent)

// Game modes configuration
export const GAME_MODES: GameMode[] = [
  {
    id: "quick-match",
    name: "Quick Match",
    description: "5-minute blitz against AI. Fast wins, fast payouts.",
    multiplier: 2,
    minBet: 0.001,
    difficulty: "Beginner",
    timeLimit: 5,
    icon: "flame",
  },
  {
    id: "strategic-duel",
    name: "Strategic Duel",
    description: "15-minute classic chess. Think deep, win big.",
    multiplier: 3,
    minBet: 0.005,
    difficulty: "Intermediate",
    timeLimit: 15,
    icon: "sword",
  },
  {
    id: "grandmaster-challenge",
    name: "Grandmaster Challenge",
    description: "30-minute battle against our strongest AI.",
    multiplier: 5,
    minBet: 0.01,
    difficulty: "Advanced",
    timeLimit: 30,
    icon: "target",
  },
  {
    id: "champions-arena",
    name: "Champion's Arena",
    description: "Ultimate test. Defeat the unbeatable for legendary rewards.",
    multiplier: 10,
    minBet: 0.05,
    difficulty: "Expert",
    timeLimit: 60,
    icon: "crown",
  },
];

// AI difficulty levels (Stockfish depth)
export const AI_DIFFICULTY: Record<GameMode["difficulty"], number> = {
  Beginner: 3,
  Intermediate: 8,
  Advanced: 15,
  Expert: 20,
};

// Blockchain.info API endpoint
export const BLOCKCHAIN_API = "https://blockchain.info";

// App metadata
export const APP_NAME = "ChessBet";
export const APP_DESCRIPTION = "Challenge our AI opponents, stake your crypto, and prove you're the grandmaster.";
