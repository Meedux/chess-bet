"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_STARTING_BALANCE, VERIFICATION_BONUS, BTC_ADDRESS } from "./constants";
import type { WalletType, WalletInfo } from "./bitcoin-wallet";

interface WalletStore {
  // State
  mode: "demo" | "live";
  address: string;
  liveBalance: number; // in satoshis
  demoBalance: number; // in satoshis
  credit: number; // bonus credit in satoshis
  isVerified: boolean;
  isLoading: boolean;
  lastFetched: number | null;
  
  // Wallet connection state (for live mode)
  connectedWallet: WalletType;
  walletInfo: WalletInfo | null;
  isConnecting: boolean;
  connectionError: string | null;

  // Actions
  setMode: (mode: "demo" | "live") => void;
  setAddress: (address: string) => void;
  setLiveBalance: (balance: number) => void;
  setDemoBalance: (balance: number) => void;
  addDemoBalance: (amount: number) => void;
  subtractDemoBalance: (amount: number) => void;
  addLiveBalance: (amount: number) => void;
  subtractLiveBalance: (amount: number) => void;
  setVerified: (verified: boolean) => void;
  setLoading: (loading: boolean) => void;
  resetDemo: () => void;
  
  // Wallet connection actions
  setConnectedWallet: (wallet: WalletType, info: WalletInfo | null) => void;
  setConnecting: (connecting: boolean) => void;
  setConnectionError: (error: string | null) => void;
  disconnectWallet: () => void;
  
  // Computed
  getEffectiveBalance: () => number;
  isWalletConnected: () => boolean;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      mode: "demo",
      address: BTC_ADDRESS,
      liveBalance: 0,
      demoBalance: DEMO_STARTING_BALANCE,
      credit: 0,
      isVerified: false,
      isLoading: false,
      lastFetched: null,
      
      // Wallet connection state
      connectedWallet: null,
      walletInfo: null,
      isConnecting: false,
      connectionError: null,

      setMode: (mode) => set({ mode }),
      
      setAddress: (address) => set({ address }),
      
      setLiveBalance: (balance) => set({ liveBalance: balance, lastFetched: Date.now() }),
      
      setDemoBalance: (balance) => set({ demoBalance: balance }),
      
      addDemoBalance: (amount) => set((state) => ({ 
        demoBalance: state.demoBalance + amount 
      })),
      
      subtractDemoBalance: (amount) => set((state) => ({ 
        demoBalance: Math.max(0, state.demoBalance - amount) 
      })),
      
      addLiveBalance: (amount) => set((state) => ({ 
        liveBalance: state.liveBalance + amount 
      })),
      
      subtractLiveBalance: (amount) => set((state) => ({ 
        liveBalance: Math.max(0, state.liveBalance - amount) 
      })),
      
      setVerified: (verified) => set({ 
        isVerified: verified,
        credit: verified ? VERIFICATION_BONUS : 0
      }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      resetDemo: () => set({ demoBalance: DEMO_STARTING_BALANCE }),
      
      // Wallet connection actions
      setConnectedWallet: (wallet, info) => set({ 
        connectedWallet: wallet, 
        walletInfo: info,
        address: info?.address || BTC_ADDRESS,
        liveBalance: info?.balance || 0,
        connectionError: null,
      }),
      
      setConnecting: (connecting) => set({ isConnecting: connecting }),
      
      setConnectionError: (error) => set({ connectionError: error, isConnecting: false }),
      
      disconnectWallet: () => set({ 
        connectedWallet: null, 
        walletInfo: null,
        address: BTC_ADDRESS,
        liveBalance: 0,
        mode: "demo",
      }),
      
      getEffectiveBalance: () => {
        const state = get();
        const baseBalance = state.mode === "demo" ? state.demoBalance : state.liveBalance;
        return baseBalance + state.credit;
      },
      
      isWalletConnected: () => {
        const state = get();
        return state.connectedWallet !== null && state.walletInfo !== null;
      },
    }),
    {
      name: "chessbet-wallet",
      partialize: (state) => ({
        mode: state.mode,
        demoBalance: state.demoBalance,
        isVerified: state.isVerified,
        credit: state.credit,
        connectedWallet: state.connectedWallet,
        address: state.address,
      }),
    }
  )
);

// Game session store
interface GameStore {
  currentGameId: string | null;
  currentMode: string | null;
  betAmount: number;
  isPlaying: boolean;
  
  startGame: (modeId: string, bet: number) => void;
  endGame: (won: boolean) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  currentGameId: null,
  currentMode: null,
  betAmount: 0,
  isPlaying: false,

  startGame: (modeId, bet) => set({
    currentGameId: crypto.randomUUID(),
    currentMode: modeId,
    betAmount: bet,
    isPlaying: true,
  }),

  endGame: (won) => {
    const { betAmount, currentMode } = get();
    const walletStore = useWalletStore.getState();
    
    if (walletStore.mode === "demo") {
      if (won) {
        // Find multiplier from mode - using dynamic import is not possible here,
        // so we use a simple lookup based on mode ID
        const multipliers: Record<string, number> = {
          "quick-match": 2,
          "strategic-duel": 3,
          "grandmaster-challenge": 5,
          "champions-arena": 10,
        };
        const multiplier = currentMode ? multipliers[currentMode] || 2 : 2;
        walletStore.addDemoBalance(betAmount * multiplier * 100000000);
      }
    }
    
    set({
      isPlaying: false,
    });
  },

  resetGame: () => set({
    currentGameId: null,
    currentMode: null,
    betAmount: 0,
    isPlaying: false,
  }),
}));
