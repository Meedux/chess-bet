"use client";

import { useCallback } from "react";
import { Chess } from "chess.js";
import type { GameMode } from "@/types";

// Simple chess AI using minimax with alpha-beta pruning
// For production, you'd want to use a proper engine like Stockfish via WASM

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Position bonus tables for better play
const PAWN_TABLE = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const KNIGHT_TABLE = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];

function evaluateBoard(chess: Chess): number {
  let score = 0;
  const board = chess.board();

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) {
        const value = PIECE_VALUES[piece.type];
        let positionBonus = 0;

        // Add position bonuses
        const index = piece.color === "w" ? row * 8 + col : (7 - row) * 8 + col;
        if (piece.type === "p") {
          positionBonus = PAWN_TABLE[index];
        } else if (piece.type === "n") {
          positionBonus = KNIGHT_TABLE[index];
        }

        if (piece.color === "w") {
          score += value + positionBonus;
        } else {
          score -= value + positionBonus;
        }
      }
    }
  }

  // Check and checkmate bonuses
  if (chess.isCheckmate()) {
    score = chess.turn() === "w" ? -100000 : 100000;
  } else if (chess.isCheck()) {
    score += chess.turn() === "w" ? -50 : 50;
  }

  return score;
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves();

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function useChessAI() {
  const getAIMove = useCallback(
    async (
      fen: string,
      difficulty: GameMode["difficulty"]
    ): Promise<string | null> => {
      return new Promise((resolve) => {
        // Use setTimeout to not block the UI
        setTimeout(() => {
          try {
            const chess = new Chess(fen);
            const moves = chess.moves();

            if (moves.length === 0) {
              resolve(null);
              return;
            }

            // Adjust depth based on difficulty
            let depth: number;
            switch (difficulty) {
              case "Beginner":
                depth = 1;
                break;
              case "Intermediate":
                depth = 2;
                break;
              case "Advanced":
                depth = 3;
                break;
              case "Expert":
                depth = 4;
                break;
              default:
                depth = 2;
            }

            // Add some randomness for lower difficulties
            const randomFactor = difficulty === "Beginner" ? 0.3 : difficulty === "Intermediate" ? 0.1 : 0;

            if (Math.random() < randomFactor) {
              // Make a random move
              const randomMove = moves[Math.floor(Math.random() * moves.length)];
              resolve(randomMove);
              return;
            }

            // Find best move using minimax
            let bestMove = moves[0];
            let bestValue = Infinity;

            for (const move of moves) {
              chess.move(move);
              const value = minimax(chess, depth, -Infinity, Infinity, true);
              chess.undo();

              if (value < bestValue) {
                bestValue = value;
                bestMove = move;
              }
            }

            resolve(bestMove);
          } catch (error) {
            console.error("AI error:", error);
            resolve(null);
          }
        }, 500); // Artificial delay for UX
      });
    },
    []
  );

  return { getAIMove };
}
