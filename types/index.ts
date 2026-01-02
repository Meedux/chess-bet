// Game mode types
export interface GameMode {
  id: string;
  name: string;
  description: string;
  multiplier: number;
  minBet: number; // in BTC
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  timeLimit: number; // in minutes
  icon: "flame" | "sword" | "target" | "crown";
}

// Wallet types
export interface WalletState {
  address: string;
  balance: number; // in satoshis
  credit: number; // bonus credit in satoshis
  isVerified: boolean;
  isLoading: boolean;
  mode: "demo" | "live";
}

// User types
export interface User {
  id: string;
  discordId?: string;
  discordUsername?: string;
  isVerified: boolean;
  createdAt: Date;
}

// Leaderboard types
export interface LeaderboardEntry {
  rank: number;
  username: string;
  wins: number;
  totalEarnings: number; // in BTC
  winRate: number; // percentage
}

// Game session types
export interface GameSession {
  id: string;
  mode: GameMode;
  betAmount: number; // in BTC
  status: "waiting" | "playing" | "won" | "lost" | "draw";
  startedAt?: Date;
  endedAt?: Date;
}

// Chess game types
export interface ChessGameState {
  fen: string;
  isPlayerTurn: boolean;
  gameOver: boolean;
  winner: "player" | "ai" | "draw" | null;
  moveHistory: string[];
  timeRemaining: number; // in seconds
}
