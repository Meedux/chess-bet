"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wallet, AlertCircle, ExternalLink, Loader2, CheckCircle, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWalletStore } from "@/lib/store";
import { detectWallets, connectWallet, type WalletType } from "@/lib/bitcoin-wallet";
import { cn } from "@/lib/utils";

const BTC_ADDRESS_REGEX = /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/;

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const walletIcons: Record<string, string> = {
  unisat: "🟧",
  xverse: "🟣",
  leather: "🟤",
  okx: "⚫",
};

const walletLinks: Record<string, string> = {
  unisat: "https://unisat.io/",
  xverse: "https://www.xverse.app/",
  leather: "https://leather.io/",
  okx: "https://www.okx.com/web3",
};

export function WalletConnectModal({ isOpen, onClose }: WalletConnectModalProps) {
  const [availableWallets, setAvailableWallets] = useState<{ type: WalletType; name: string; available: boolean }[]>([]);
  const [connectingWallet, setConnectingWallet] = useState<WalletType>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualAddress, setManualAddress] = useState("");
  const [isValidatingAddress, setIsValidatingAddress] = useState(false);

  const { setConnectedWallet, setConnecting, setMode, setAddress, setLiveBalance } = useWalletStore();

  useEffect(() => {
    if (isOpen) {
      const wallets = detectWallets();
      setAvailableWallets(wallets);
      setError(null);
      setSuccess(false);
      setShowManualInput(false);
      setManualAddress("");
    }
  }, [isOpen]);

  const handleConnect = useCallback(async (walletType: WalletType) => {
    if (!walletType) return;

    setConnectingWallet(walletType);
    setConnecting(true);
    setError(null);

    try {
      const walletInfo = await connectWallet(walletType);
      
      if (walletInfo) {
        setConnectedWallet(walletType, walletInfo);
        setMode("live");
        setSuccess(true);
        setTimeout(() => onClose(), 1500);
      } else {
        throw new Error("Failed to connect wallet");
      }
    } catch (err) {
      console.error("Wallet connection error:", err);
      setError(err instanceof Error ? err.message : "Failed to connect wallet. Please try again.");
    } finally {
      setConnectingWallet(null);
      setConnecting(false);
    }
  }, [setConnectedWallet, setConnecting, setMode, onClose]);

  const handleManualConnect = useCallback(async () => {
    const trimmedAddress = manualAddress.trim();
    
    if (!trimmedAddress) {
      setError("Please enter a Bitcoin address");
      return;
    }

    if (!BTC_ADDRESS_REGEX.test(trimmedAddress)) {
      setError("Invalid Bitcoin address format. Please enter a valid mainnet address (starting with 1, 3, or bc1)");
      return;
    }

    setIsValidatingAddress(true);
    setError(null);

    try {
      const response = await fetch(`/api/btc-balance?address=${trimmedAddress}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to validate address");
      }

      setAddress(trimmedAddress);
      setLiveBalance(data.balance || 0);
      setMode("live");
      setSuccess(true);
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      console.error("Manual address validation error:", err);
      setError(err instanceof Error ? err.message : "Failed to validate address. Please check the address and try again.");
    } finally {
      setIsValidatingAddress(false);
    }
  }, [manualAddress, setAddress, setLiveBalance, setMode, onClose]);

  const hasAvailableWallets = availableWallets.some((w) => w.available);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop - covers entire screen */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              backdropFilter: "blur(4px)",
              zIndex: 9998,
            }}
          />

          {/* Modal - FORCE CENTERED */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 9999,
              width: "100%",
              maxWidth: "28rem",
              padding: "1rem",
            }}
          >
            <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Connect Wallet</h2>
                    <p className="text-sm text-gray-400">Connect your Bitcoin wallet to play live</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {success ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Wallet Connected!</h3>
                    <p className="text-gray-400">You can now play in Live mode</p>
                  </motion.div>
                ) : (
                  <>
                    {/* Error Message */}
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3"
                      >
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-400">{error}</p>
                      </motion.div>
                    )}

                    {/* Manual Address Input */}
                    {showManualInput ? (
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm text-gray-400 block mb-2">
                            Enter Your Bitcoin Address
                          </label>
                          <input
                            type="text"
                            value={manualAddress}
                            onChange={(e) => setManualAddress(e.target.value)}
                            placeholder="bc1q... or 1... or 3..."
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
                            disabled={isValidatingAddress}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Enter a valid Bitcoin mainnet address to view balance and play
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={handleManualConnect}
                            disabled={isValidatingAddress || !manualAddress.trim()}
                            className="flex-1"
                          >
                            {isValidatingAddress ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Validating...
                              </>
                            ) : (
                              "Connect Address"
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setShowManualInput(false);
                              setManualAddress("");
                              setError(null);
                            }}
                            disabled={isValidatingAddress}
                          >
                            Back
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Wallet List */}
                        <div className="space-y-3">
                          {availableWallets.map((wallet) => (
                            <button
                              key={wallet.type}
                              onClick={() => wallet.available && handleConnect(wallet.type)}
                              disabled={!wallet.available || connectingWallet !== null}
                              className={cn(
                                "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                                wallet.available
                                  ? "bg-gray-800/50 border-gray-700 hover:bg-gray-800 hover:border-amber-500/50 cursor-pointer"
                                  : "bg-gray-900/50 border-gray-800 cursor-not-allowed opacity-50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{walletIcons[wallet.type || ""] || "💳"}</span>
                                <div className="text-left">
                                  <span className="text-white font-medium block">{wallet.name}</span>
                                  {!wallet.available && (
                                    <span className="text-xs text-gray-500">Not installed</span>
                                  )}
                                </div>
                              </div>
                              
                              {connectingWallet === wallet.type ? (
                                <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
                              ) : wallet.available ? (
                                <span className="text-xs text-green-500 bg-green-500/10 px-2 py-1 rounded">
                                  Available
                                </span>
                              ) : (
                                <a
                                  href={walletLinks[wallet.type || ""] || "#"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-amber-500 hover:text-amber-400 transition-colors"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                            </button>
                          ))}
                        </div>

                        {/* Manual Address Option */}
                        <div className="mt-4">
                          <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                              <div className="w-full border-t border-gray-800"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                              <span className="px-2 bg-gray-900 text-gray-500">or</span>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => setShowManualInput(true)}
                            className="w-full mt-4 flex items-center justify-between p-4 rounded-xl border bg-gray-800/50 border-gray-700 hover:bg-gray-800 hover:border-amber-500/50 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <KeyRound className="w-5 h-5 text-amber-500" />
                              <div className="text-left">
                                <span className="text-white font-medium block">Paste BTC Address</span>
                                <span className="text-xs text-gray-500">Enter address manually</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-400">→</span>
                          </button>
                        </div>

                        {/* No Wallets Available */}
                        {!hasAvailableWallets && (
                          <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                            <div className="flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-sm text-amber-400 font-medium">No Bitcoin wallets detected</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Install a Bitcoin wallet extension to connect. We recommend Unisat or Xverse.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Demo Mode Option */}
                    {!showManualInput && (
                      <div className="mt-6 pt-6 border-t border-gray-800">
                        <Button
                          variant="outline"
                          onClick={onClose}
                          className="w-full"
                        >
                          Continue in Demo Mode
                        </Button>
                        <p className="text-xs text-gray-500 text-center mt-3">
                          Demo mode uses simulated BTC for practice. No real funds required.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
