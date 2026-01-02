"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, Trophy, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Chess Piece */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <div className="text-[40rem] leading-none select-none text-gray-800">♚</div>
      </div>

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-transparent to-gray-950" />
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-transparent to-gray-950" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-amber-500 text-sm font-semibold tracking-widest uppercase mb-4">
            Premium Chess Gaming
          </p>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-4">
            Bet on Your
            <br />
            <span className="text-amber-500">Chess Skills</span>
          </h1>
          
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Challenge our AI opponents, stake your crypto, and prove you&apos;re the grandmaster.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button asChild size="xl">
              <Link href="/play">
                <Zap className="w-5 h-5" />
                Play Now
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="#how-it-works">
                Learn More
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-3 gap-8 max-w-2xl mx-auto"
        >
          <div className="text-center">
            <Trophy className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-white">2x - 10x</p>
            <p className="text-sm text-gray-500">Potential Wins</p>
          </div>
          <div className="text-center">
            <Zap className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-white">Instant</p>
            <p className="text-sm text-gray-500">Payouts</p>
          </div>
          <div className="text-center">
            <Shield className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-white">100%</p>
            <p className="text-sm text-gray-500">Secure</p>
          </div>
        </motion.div>
      </div>

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent" />
    </section>
  );
}
