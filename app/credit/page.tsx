"use client";

import { useEffect, useRef } from "react";
import { signIn, useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { MessageCircle, CheckCircle, Gift, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useWalletStore } from "@/lib/store";
import { formatBTC } from "@/lib/utils";
import { VERIFICATION_BONUS } from "@/lib/constants";

export default function CreditPage() {
  const { data: session, status } = useSession();
  const { isVerified, setVerified } = useWalletStore();
  const hasProcessedRef = useRef(false);

  // Add credit when Discord is connected for the first time
  useEffect(() => {
    if (session?.user && !isVerified && !hasProcessedRef.current) {
      hasProcessedRef.current = true;
      setVerified(true); // This also adds the VERIFICATION_BONUS credit
    }
  }, [session, isVerified, setVerified]);

  const handleDiscordSignIn = () => {
    signIn("discord", { callbackUrl: "/credit" });
  };

  return (
    <main className="min-h-screen bg-gray-950 pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Get <span className="text-amber-500">$10 Free</span> Credit
          </h1>
          <p className="text-gray-400 text-lg">
            Connect your Discord account to receive $10 in free betting credit.
            Start playing chess and winning BTC instantly!
          </p>
        </motion.div>

        {/* Discord Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-gray-700">
            <CardContent className="p-8">
              {status === "loading" ? (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-4" />
                  <p className="text-gray-400">Checking verification status...</p>
                </div>
              ) : session?.user ? (
                // Verified State
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    You&apos;re Verified!
                  </h2>
                  <p className="text-gray-400 mb-6">
                    Connected as <span className="text-[#5865F2] font-medium">{session.user.name}</span>
                  </p>
                  
                  <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Gift className="w-5 h-5 text-amber-500" />
                      <span className="text-gray-400">Credit Added</span>
                    </div>
                    <p className="text-3xl font-bold text-amber-500 font-mono">
                      +{formatBTC(VERIFICATION_BONUS)} BTC
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      ≈ $10.00 USD
                    </p>
                  </div>

                  <Button asChild size="lg" className="w-full">
                    <a href="/play">Start Playing</a>
                  </Button>
                </div>
              ) : (
                // Connect State
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-[#5865F2]/20 flex items-center justify-center mx-auto mb-6">
                    <MessageCircle className="w-10 h-10 text-[#5865F2]" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    Connect Discord
                  </h2>
                  <p className="text-gray-400 mb-8">
                    Link your Discord account to verify your identity and claim your $10 bonus instantly.
                  </p>

                  <Button
                    onClick={handleDiscordSignIn}
                    size="lg"
                    className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Connect Discord
                  </Button>

                  <p className="text-xs text-gray-500 mt-4">
                    By connecting, you agree to our{" "}
                    <a href="/terms" className="text-amber-500 hover:underline">
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" className="text-amber-500 hover:underline">
                      Privacy Policy
                    </a>
                    .
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-8 space-y-2"
        >
          <p className="text-sm text-gray-500">
            One bonus per user. Credit cannot be withdrawn directly.
          </p>
          <p className="text-sm text-gray-500">
            Winnings from bonus credit are fully withdrawable.
          </p>
        </motion.div>
      </div>
    </main>
  );
}
