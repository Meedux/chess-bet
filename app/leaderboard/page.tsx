"use client";

import { motion } from "framer-motion";
import { Trophy, TrendingUp, Medal, Crown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock leaderboard data - in production, this would come from an API
const leaderboardData = [
  { rank: 1, username: "GrandMaster420", wins: 156, totalEarnings: 2.4532, winRate: 78 },
  { rank: 2, username: "ChessKing_Pro", wins: 142, totalEarnings: 1.8921, winRate: 72 },
  { rank: 3, username: "QueenSlayer", wins: 128, totalEarnings: 1.5647, winRate: 68 },
  { rank: 4, username: "KnightRider88", wins: 115, totalEarnings: 1.2834, winRate: 65 },
  { rank: 5, username: "BishopBoss", wins: 98, totalEarnings: 0.9876, winRate: 62 },
  { rank: 6, username: "RookMaster", wins: 89, totalEarnings: 0.8543, winRate: 59 },
  { rank: 7, username: "PawnStorm", wins: 76, totalEarnings: 0.7234, winRate: 56 },
  { rank: 8, username: "CheckMate99", wins: 65, totalEarnings: 0.6123, winRate: 54 },
  { rank: 9, username: "CastleKing", wins: 54, totalEarnings: 0.5012, winRate: 51 },
  { rank: 10, username: "EndgameExpert", wins: 48, totalEarnings: 0.4567, winRate: 49 },
];

function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
      return <Crown className="w-6 h-6 text-amber-400" />;
    case 2:
      return <Medal className="w-6 h-6 text-gray-300" />;
    case 3:
      return <Medal className="w-6 h-6 text-amber-600" />;
    default:
      return <span className="w-6 h-6 flex items-center justify-center text-gray-400 font-bold">{rank}</span>;
  }
}

function getRankBg(rank: number) {
  switch (rank) {
    case 1:
      return "bg-gradient-to-r from-amber-500/20 to-transparent border-amber-500/30";
    case 2:
      return "bg-gradient-to-r from-gray-400/20 to-transparent border-gray-400/30";
    case 3:
      return "bg-gradient-to-r from-amber-700/20 to-transparent border-amber-700/30";
    default:
      return "bg-gray-900/50 border-gray-800";
  }
}

export default function LeaderboardPage() {
  return (
    <main className="min-h-screen bg-gray-950 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/20 mb-4">
            <Trophy className="w-8 h-8 text-amber-500" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Leaderboard
          </h1>
          <p className="text-gray-400 text-lg">
            Top players ranked by total earnings
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          <Card className="text-center">
            <CardContent className="pt-6">
              <Trophy className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">1,234</p>
              <p className="text-sm text-gray-400">Total Games</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">12.5 BTC</p>
              <p className="text-sm text-gray-400">Total Payouts</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Medal className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">58%</p>
              <p className="text-sm text-gray-400">Avg Win Rate</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leaderboard Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Players</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2 p-4">
                {leaderboardData.map((player, index) => (
                  <motion.div
                    key={player.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={`flex items-center gap-4 p-4 rounded-xl border ${getRankBg(player.rank)}`}
                  >
                    {/* Rank */}
                    <div className="w-10 flex justify-center">
                      {getRankIcon(player.rank)}
                    </div>

                    {/* Username */}
                    <div className="flex-1">
                      <p className="font-semibold text-white">{player.username}</p>
                      <p className="text-sm text-gray-400">{player.wins} wins</p>
                    </div>

                    {/* Win Rate */}
                    <div className="hidden sm:block text-right">
                      <Badge
                        variant={
                          player.winRate >= 70
                            ? "success"
                            : player.winRate >= 50
                            ? "default"
                            : "outline"
                        }
                      >
                        {player.winRate}% WR
                      </Badge>
                    </div>

                    {/* Earnings */}
                    <div className="text-right">
                      <p className="font-bold text-amber-500 font-mono">
                        {player.totalEarnings.toFixed(4)} BTC
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-500 text-sm mt-8"
        >
          Leaderboard updates every hour. Minimum 10 games required to appear.
        </motion.p>
      </div>
    </main>
  );
}
