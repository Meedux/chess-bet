"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Swords, Target, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GAME_MODES } from "@/lib/constants";
import type { GameMode } from "@/types";

const iconMap = {
  flame: Flame,
  sword: Swords,
  target: Target,
  crown: Crown,
};

function GameModeCard({ mode, index }: { mode: GameMode; index: number }) {
  const Icon = iconMap[mode.icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="group relative overflow-hidden hover:border-amber-500/50 transition-all duration-300">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20 transition-colors">
              <Icon className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-amber-500">
              {mode.multiplier}x
            </span>
          </div>

          {/* Title & Description */}
          <h3 className="text-xl font-bold text-white mb-2">{mode.name}</h3>
          <p className="text-gray-400 text-sm mb-6 min-h-[40px]">
            {mode.description}
          </p>

          {/* Details */}
          <div className="flex items-center justify-between text-sm mb-6">
            <div>
              <p className="text-gray-500">Min Bet</p>
              <p className="text-white font-mono">{mode.minBet} BTC</p>
            </div>
            <div className="text-right">
              <p className="text-gray-500">Difficulty</p>
              <p className="text-white">{mode.difficulty}</p>
            </div>
          </div>

          {/* CTA */}
          <Button asChild className="w-full">
            <Link href={`/play?mode=${mode.id}`}>
              Play Now
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function GameModesSection() {
  return (
    <section id="games" className="py-24 bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 text-sm font-semibold tracking-widest uppercase mb-4">
            Choose Your Battle
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Game Modes
          </h2>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {GAME_MODES.map((mode, index) => (
            <GameModeCard key={mode.id} mode={mode} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
