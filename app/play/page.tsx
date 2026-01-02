"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Chess } from "chess.js";
import { motion } from "framer-motion";
import { Clock, Trophy, XCircle, RotateCcw, ArrowLeft, Coins, Loader2 } from "lucide-react";
import { ChessBoard } from "@/components/chess/chess-board";
import { useChessAI } from "@/components/chess/chess-ai";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWalletStore } from "@/lib/store";
import { GAME_MODES, HOUSE_BTC_ADDRESS } from "@/lib/constants";
import { formatBTC, cn } from "@/lib/utils";
import { sendBitcoin } from "@/lib/bitcoin-wallet";

type GameStatus = "betting" | "playing" | "won" | "lost" | "draw";

// Loading fallback component
function PlayPageLoading() {
  return (
    <main className="min-h-screen bg-gray-950 pt-24 pb-16 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Loading game...</p>
      </div>
    </main>
  );
}

// Main play content component that uses useSearchParams
function PlayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modeId = searchParams.get("mode") || "quick-match";

  // Derive game mode from modeId using useMemo instead of useEffect
  const gameMode = useMemo(() => {
    return GAME_MODES.find((m) => m.id === modeId) || null;
  }, [modeId]);
  
  const [chess] = useState(() => new Chess());
  const [position, setPosition] = useState(chess.fen());
  const [status, setStatus] = useState<GameStatus>("betting");
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  
  // Initialize bet amount based on game mode (user can change this)
  const [betAmount, setBetAmount] = useState(() => gameMode?.minBet || 0.001);

  const { getAIMove } = useChessAI();
  const { 
    mode: walletMode, 
    demoBalance, 
    liveBalance, 
    credit, 
    subtractDemoBalance, 
    addDemoBalance,
    subtractLiveBalance,
    addLiveBalance,
    connectedWallet,
  } = useWalletStore();

  // Get current balance
  const currentBalance = walletMode === "demo" ? demoBalance : liveBalance;
  const totalBalance = currentBalance + credit;

  // Timer countdown
  useEffect(() => {
    if (status !== "playing") return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Time's up - player loses
          setStatus("lost");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  // Check game over conditions after each move
  const checkGameOver = useCallback(() => {
    if (status !== "playing") return;

    if (chess.isGameOver()) {
      if (chess.isCheckmate()) {
        // Check who won
        setStatus(chess.turn() === "b" ? "won" : "lost");
      } else if (chess.isDraw() || chess.isStalemate()) {
        setStatus("draw");
      }
    }
  }, [chess, status]);

  // Handle player move
  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (status !== "playing" || isAIThinking) return false;

      try {
        const move = chess.move({ from, to, promotion });
        if (move) {
          setPosition(chess.fen());
          setMoveHistory((prev) => [...prev, move.san]);

          // Check game over after player move
          setTimeout(() => checkGameOver(), 100);

          // AI responds after player move
          if (!chess.isGameOver()) {
            setIsAIThinking(true);
            getAIMove(chess.fen(), gameMode?.difficulty || "Intermediate").then(
              (aiMove) => {
                if (aiMove) {
                  const aiMoveResult = chess.move(aiMove);
                  if (aiMoveResult) {
                    setPosition(chess.fen());
                    setMoveHistory((prev) => [...prev, aiMoveResult.san]);
                    // Check game over after AI move
                    setTimeout(() => checkGameOver(), 100);
                  }
                }
                setIsAIThinking(false);
              }
            );
          }
          return true;
        }
      } catch {
        return false;
      }
      return false;
    },
    [chess, status, isAIThinking, getAIMove, gameMode, checkGameOver]
  );

  // Start game
  const startGame = async () => {
    if (!gameMode) return;

    const betInSatoshis = Math.round(betAmount * 100000000);
    if (betInSatoshis > totalBalance) {
      alert("Insufficient balance!");
      return;
    }

    if (walletMode === "demo") {
      subtractDemoBalance(betInSatoshis);
    } else if (walletMode === "live" && connectedWallet) {
      // For live mode, we need to send the bet to the house address
      try {
        const txid = await sendBitcoin(connectedWallet, HOUSE_BTC_ADDRESS, betInSatoshis);
        console.log("Bet transaction:", txid);
        subtractLiveBalance(betInSatoshis);
      } catch (error) {
        alert(`Failed to place bet: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return;
      }
    }

    chess.reset();
    setPosition(chess.fen());
    setMoveHistory([]);
    setTimeRemaining(gameMode.timeLimit * 60);
    setStatus("playing");
  };

  // Handle game end - payout
  useEffect(() => {
    if (status === "won" && gameMode) {
      const winnings = Math.round(betAmount * gameMode.multiplier * 100000000);
      if (walletMode === "demo") {
        addDemoBalance(winnings);
      } else {
        // In live mode, winnings would be sent from the house wallet
        // For now, we just update the local balance (in production, this would be handled server-side)
        addLiveBalance(winnings);
      }
    } else if (status === "draw") {
      // Return bet on draw
      const betInSatoshis = Math.round(betAmount * 100000000);
      if (walletMode === "demo") {
        addDemoBalance(betInSatoshis);
      } else {
        addLiveBalance(betInSatoshis);
      }
    }
  }, [status, gameMode, betAmount, walletMode, addDemoBalance, addLiveBalance]);

  // Reset game
  const resetGame = () => {
    chess.reset();
    setPosition(chess.fen());
    setMoveHistory([]);
    setStatus("betting");
    setTimeRemaining(gameMode?.timeLimit ? gameMode.timeLimit * 60 : 0);
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!gameMode) {
    return (
      <div className="min-h-screen bg-gray-950 pt-24 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => router.push("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-4">
            <Badge variant={walletMode === "demo" ? "demo" : "live"}>
              {walletMode === "demo" ? "Demo Mode" : "Live Mode"}
            </Badge>
            {status === "playing" && (
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg",
                  timeRemaining < 60
                    ? "bg-red-500/20 text-red-400"
                    : "bg-gray-800 text-white"
                )}
              >
                <Clock className="w-5 h-5" />
                {formatTime(timeRemaining)}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game Info Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{gameMode.name}</span>
                  <span className="text-amber-500">{gameMode.multiplier}x</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Difficulty</span>
                  <span className="text-white">{gameMode.difficulty}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Time Limit</span>
                  <span className="text-white">{gameMode.timeLimit} min</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Min Bet</span>
                  <span className="text-white font-mono">{gameMode.minBet} BTC</span>
                </div>
              </CardContent>
            </Card>

            {/* Betting Panel */}
            {status === "betting" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-500" />
                    Place Your Bet
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 block mb-2">
                      Bet Amount (BTC)
                    </label>
                    <input
                      type="number"
                      value={betAmount}
                      onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                      min={gameMode.minBet}
                      max={totalBalance / 100000000}
                      step={0.001}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Potential Win</span>
                    <span className="text-green-400 font-mono">
                      {(betAmount * gameMode.multiplier).toFixed(4)} BTC
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Your Balance</span>
                    <span className="text-white font-mono">
                      {formatBTC(totalBalance)} BTC
                    </span>
                  </div>
                  <Button
                    onClick={startGame}
                    className="w-full"
                    size="lg"
                    disabled={betAmount < gameMode.minBet || betAmount * 100000000 > totalBalance}
                  >
                    Start Game
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Game Result */}
            {(status === "won" || status === "lost" || status === "draw") && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card
                  className={cn(
                    "border-2",
                    status === "won"
                      ? "border-green-500"
                      : status === "lost"
                      ? "border-red-500"
                      : "border-gray-500"
                  )}
                >
                  <CardContent className="pt-6 text-center">
                    {status === "won" ? (
                      <>
                        <Trophy className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">
                          Victory!
                        </h3>
                        <p className="text-green-400 text-xl font-mono">
                          +{(betAmount * gameMode.multiplier).toFixed(4)} BTC
                        </p>
                      </>
                    ) : status === "lost" ? (
                      <>
                        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">
                          Defeat
                        </h3>
                        <p className="text-red-400 text-xl font-mono">
                          -{betAmount.toFixed(4)} BTC
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mx-auto mb-4">
                          <span className="text-3xl">🤝</span>
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">
                          Draw
                        </h3>
                        <p className="text-gray-400">Bet returned</p>
                      </>
                    )}
                    <Button
                      onClick={resetGame}
                      variant="outline"
                      className="mt-6"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Play Again
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Move History */}
            <Card>
              <CardHeader>
                <CardTitle>Move History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-48 overflow-y-auto">
                  {moveHistory.length === 0 ? (
                    <p className="text-gray-500 text-sm">No moves yet</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                      {moveHistory.map((move, i) => (
                        <div
                          key={i}
                          className={cn(
                            "px-2 py-1 rounded",
                            i % 2 === 0 ? "bg-gray-800" : "bg-gray-800/50"
                          )}
                        >
                          {Math.floor(i / 2) + 1}. {move}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chess Board */}
          <div className="lg:col-span-2">
            <div className="relative">
              <ChessBoard
                position={position}
                onMove={handleMove}
                disabled={status !== "playing" || isAIThinking}
                playerColor="white"
              />

              {/* AI Thinking Overlay */}
              {isAIThinking && (
                <div className="absolute inset-0 bg-gray-950/50 flex items-center justify-center">
                  <div className="bg-gray-900 rounded-xl px-6 py-4 flex items-center gap-3">
                    <div className="animate-spin w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full" />
                    <span className="text-white">AI is thinking...</span>
                  </div>
                </div>
              )}

              {/* Game Status Overlay */}
              {status === "betting" && (
                <div className="absolute inset-0 bg-gray-950/80 flex items-center justify-center">
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Ready to Play?
                    </h3>
                    <p className="text-gray-400">
                      Place your bet to start the game
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Default export wraps PlayContent in Suspense for useSearchParams
export default function PlayPage() {
  return (
    <Suspense fallback={<PlayPageLoading />}>
      <PlayContent />
    </Suspense>
  );
}
