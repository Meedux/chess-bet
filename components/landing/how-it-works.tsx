"use client";

import { motion } from "framer-motion";
import { Wallet, Gamepad2, Trophy } from "lucide-react";

const steps = [
  {
    number: 1,
    icon: Wallet,
    title: "Deposit BTC",
    description: "Fund your wallet with Bitcoin. Minimum deposit is 0.001 BTC.",
  },
  {
    number: 2,
    icon: Gamepad2,
    title: "Choose Your Game",
    description: "Select a game mode and difficulty that matches your skill level.",
  },
  {
    number: 3,
    icon: Trophy,
    title: "Win & Withdraw",
    description: "Beat the AI and multiply your stake. Instant withdrawals to your wallet.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-gray-900/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 text-sm font-semibold tracking-widest uppercase mb-4">
            Simple & Secure
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            How It Works
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting Line */}
          <div className="hidden md:block absolute top-16 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-gray-800 via-amber-500/30 to-gray-800" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="text-center relative"
              >
                {/* Icon Circle */}
                <div className="relative inline-flex mb-6">
                  <div className="w-24 h-24 rounded-full border-2 border-gray-700 bg-gray-900 flex items-center justify-center">
                    <step.icon className="w-10 h-10 text-amber-500" />
                  </div>
                  {/* Number Badge */}
                  <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-amber-500 text-gray-900 flex items-center justify-center font-bold text-sm">
                    {step.number}
                  </div>
                </div>

                {/* Text */}
                <h3 className="text-xl font-bold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-gray-400 text-sm max-w-xs mx-auto">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
