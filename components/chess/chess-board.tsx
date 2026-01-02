"use client";

import { useState, useCallback, useMemo } from "react";
import { Chess, Square } from "chess.js";

// Piece images using Unicode chess symbols with proper styling
const PIECE_SYMBOLS: Record<string, string> = {
  wp: "♙",
  wr: "♖",
  wn: "♘",
  wb: "♗",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  br: "♜",
  bn: "♞",
  bb: "♝",
  bq: "♛",
  bk: "♚",
};

interface ChessBoardProps {
  position: string; // FEN string
  onMove: (from: string, to: string, promotion?: string) => boolean;
  disabled?: boolean;
  playerColor: "white" | "black";
}

export function ChessBoard({ position, onMove, disabled = false, playerColor }: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  // Parse FEN to get board position
  const board = useMemo(() => {
    const chess = new Chess(position);
    return chess.board();
  }, [position]);

  const isFlipped = playerColor === "black";

  // Get legal moves for a square
  const getLegalMoves = useCallback((square: string) => {
    try {
      const chess = new Chess(position);
      const moves = chess.moves({ square: square as Square, verbose: true });
      return moves.map((m) => m.to);
    } catch {
      return [];
    }
  }, [position]);

  // Handle square click
  const handleSquareClick = (square: string) => {
    if (disabled) return;

    const chess = new Chess(position);
    const piece = chess.get(square as Square);

    // If clicking on own piece, select it
    if (piece && piece.color === (playerColor === "white" ? "w" : "b")) {
      setSelectedSquare(square);
      setLegalMoves(getLegalMoves(square));
      return;
    }

    // If a piece is selected and clicking on a legal move square
    if (selectedSquare && legalMoves.includes(square)) {
      // Check for pawn promotion
      const movingPiece = chess.get(selectedSquare as Square);
      const isPromotion =
        movingPiece?.type === "p" &&
        ((movingPiece.color === "w" && square[1] === "8") ||
          (movingPiece.color === "b" && square[1] === "1"));

      const success = onMove(selectedSquare, square, isPromotion ? "q" : undefined);
      if (success) {
        setLastMove({ from: selectedSquare, to: square });
      }
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    // Clear selection
    setSelectedSquare(null);
    setLegalMoves([]);
  };

  // Render a single square
  const renderSquare = (row: number, col: number) => {
    const actualRow = isFlipped ? row : 7 - row;
    const actualCol = isFlipped ? 7 - col : col;
    const square = `${String.fromCharCode(97 + actualCol)}${actualRow + 1}`;
    const isLight = (actualRow + actualCol) % 2 === 1;
    const piece = board[7 - actualRow]?.[actualCol];

    const isSelected = selectedSquare === square;
    const isLegalMove = legalMoves.includes(square);
    const isLastMoveSquare = lastMove?.from === square || lastMove?.to === square;

    let bgColor = isLight ? "bg-amber-100" : "bg-amber-800";
    if (isSelected) {
      bgColor = "bg-amber-400";
    } else if (isLastMoveSquare) {
      bgColor = isLight ? "bg-yellow-200" : "bg-yellow-600";
    }

    return (
      <div
        key={square}
        className={`relative aspect-square ${bgColor} flex items-center justify-center cursor-pointer transition-colors hover:brightness-110`}
        onClick={() => handleSquareClick(square)}
      >
        {/* Piece */}
        {piece && (
          <span
            className={`text-4xl sm:text-5xl lg:text-6xl select-none ${
              piece.color === "w" ? "text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]" : "text-gray-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.3)]"
            }`}
            style={{ lineHeight: 1 }}
          >
            {PIECE_SYMBOLS[`${piece.color}${piece.type}`]}
          </span>
        )}

        {/* Legal move indicator */}
        {isLegalMove && !piece && (
          <div className="absolute w-3 h-3 rounded-full bg-gray-900/30" />
        )}
        {isLegalMove && piece && (
          <div className="absolute inset-0 border-4 border-gray-900/30 rounded-sm" />
        )}

        {/* Coordinates */}
        {col === 0 && (
          <span className={`absolute left-1 top-0.5 text-xs font-bold ${isLight ? "text-amber-800" : "text-amber-100"}`}>
            {actualRow + 1}
          </span>
        )}
        {row === 7 && (
          <span className={`absolute right-1 bottom-0.5 text-xs font-bold ${isLight ? "text-amber-800" : "text-amber-100"}`}>
            {String.fromCharCode(97 + actualCol)}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="grid grid-cols-8 border-4 border-amber-900 rounded-lg overflow-hidden shadow-2xl">
        {Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 8 }, (_, col) => renderSquare(row, col))
        )}
      </div>
    </div>
  );
}
