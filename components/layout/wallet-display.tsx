"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Wallet, ChevronDown, RefreshCw, LogOut, Link2, CheckCircle } from "lucide-react";
import { useWalletStore } from "@/lib/store";
import { formatBTC } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { WalletConnectModal } from "@/components/wallet/wallet-connect-modal";
import { getWalletBalance } from "@/lib/bitcoin-wallet";

export function WalletDisplay() {
  const { data: session } = useSession();
  const { 
    mode, 
    setMode, 
    liveBalance, 
    demoBalance, 
    credit, 
    isVerified, 
    isLoading, 
    setLiveBalance, 
    setLoading,
    address,
    resetDemo,
    connectedWallet,
    disconnectWallet,
  } = useWalletStore();
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch live balance from wallet or API
  const fetchLiveBalance = useCallback(async () => {
    if (mode !== "live") return;
    
    setLoading(true);
    try {
      if (connectedWallet && address) {
        // Use wallet-specific balance fetching
        const balance = await getWalletBalance(connectedWallet, address);
        setLiveBalance(balance);
      } else {
        // Fallback to API for hardcoded address
        const response = await fetch(`/api/btc-balance?address=${address}`);
        const data = await response.json();
        if (data.balance !== undefined) {
          setLiveBalance(data.balance);
        }
      }
    } catch (error) {
      console.error("Failed to fetch BTC balance:", error);
    } finally {
      setLoading(false);
    }
  }, [mode, address, connectedWallet, setLoading, setLiveBalance]);

  useEffect(() => {
    if (mode === "live" && mounted) {
      fetchLiveBalance();
    }
  }, [mode, mounted, fetchLiveBalance]);

  // Handle switching to live mode
  const handleSwitchToLive = () => {
    if (!connectedWallet) {
      // Open wallet connect modal if not connected
      setWalletModalOpen(true);
      setDropdownOpen(false);
    } else {
      setMode("live");
    }
  };

  // Handle disconnecting wallet
  const handleDisconnect = () => {
    disconnectWallet();
    setDropdownOpen(false);
  };

  const currentBalance = mode === "demo" ? demoBalance : liveBalance;
  const totalBalance = currentBalance + credit;

  // Check if Discord is verified (either from session or store)
  const isDiscordVerified = !!session?.user || isVerified;

  if (!mounted) {
    return (
      <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2">
        <Wallet className="w-4 h-4 text-amber-500" />
        <span className="text-white font-mono">Loading...</span>
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-2">
      {/* Verified Badge - Green badge next to wallet */}
      {isDiscordVerified && (
        <div className="hidden sm:flex items-center gap-1 bg-green-500/20 border border-green-500/30 text-green-400 px-2 py-1 rounded-lg text-xs font-medium">
          <CheckCircle className="w-3 h-3" />
          Verified
        </div>
      )}
      
      {/* Wallet Button */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={cn(
            "flex items-center gap-2 bg-gray-900 border rounded-lg px-4 py-2 transition-all",
            mode === "demo" 
              ? "border-blue-500/50 hover:border-blue-500" 
              : "border-gray-800 hover:border-gray-700"
          )}
        >
          <Wallet className="w-4 h-4 text-amber-500" />
          <span className="text-white font-mono text-sm">
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              `${formatBTC(totalBalance)} BTC`
            )}
          </span>
          <ChevronDown className={cn(
            "w-4 h-4 text-gray-400 transition-transform",
            dropdownOpen && "rotate-180"
          )} />
        </button>

        {/* Dropdown */}
        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-64 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-50">
            {/* Mode Toggle */}
            <div className="p-3 border-b border-gray-800">
              <div className="flex gap-2">
                <button
                  onClick={() => setMode("demo")}
                  className={cn(
                    "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all",
                    mode === "demo"
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "bg-gray-800 text-gray-400 hover:text-white"
                  )}
                >
                  Demo
                </button>
                <button
                  onClick={handleSwitchToLive}
                  className={cn(
                    "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all",
                    mode === "live"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-gray-800 text-gray-400 hover:text-white"
                  )}
                >
                  {connectedWallet ? "Live" : "Connect"}
                </button>
              </div>
              {connectedWallet && mode === "live" && (
                <div className="mt-2 text-xs text-gray-500 text-center truncate">
                  {address.slice(0, 8)}...{address.slice(-6)}
                </div>
              )}
            </div>

            {/* Balance Info */}
            <div className="p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Balance:</span>
                <span className="text-white font-mono">{formatBTC(currentBalance)} BTC</span>
              </div>
              {credit > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Credit:</span>
                  <span className="text-green-400 font-mono">+{formatBTC(credit)} BTC</span>
                </div>
              )}
              <div className="flex justify-between text-sm pt-2 border-t border-gray-800">
                <span className="text-gray-300 font-medium">Total:</span>
                <span className="text-amber-500 font-mono font-bold">{formatBTC(totalBalance)} BTC</span>
              </div>
            </div>

            {/* Actions */}
            <div className="p-3 border-t border-gray-800 space-y-2">
              {mode === "demo" && (
                <button
                  onClick={() => {
                    resetDemo();
                    setDropdownOpen(false);
                  }}
                  className="w-full py-2 px-3 rounded-lg text-sm font-medium bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 transition-all"
                >
                  Reset Demo Balance
                </button>
              )}
              {mode === "live" && (
                <>
                  <button
                    onClick={() => {
                      fetchLiveBalance();
                      setDropdownOpen(false);
                    }}
                    className="w-full py-2 px-3 rounded-lg text-sm font-medium bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh Balance
                  </button>
                  {connectedWallet && (
                    <button
                      onClick={handleDisconnect}
                      className="w-full py-2 px-3 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Disconnect Wallet
                    </button>
                  )}
                </>
              )}
              {!connectedWallet && mode === "demo" && (
                <button
                  onClick={() => {
                    setWalletModalOpen(true);
                    setDropdownOpen(false);
                  }}
                  className="w-full py-2 px-3 rounded-lg text-sm font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Link2 className="w-4 h-4" />
                  Connect Wallet for Live Mode
                </button>
              )}
            </div>

            {/* Current Mode Badge */}
            <div className="p-3 bg-gray-950 text-center">
              <Badge variant={mode === "demo" ? "demo" : "live"}>
                {mode === "demo" ? "Demo Mode" : "Live Mode"}
              </Badge>
            </div>
          </div>
        )}
      </div>
      
      {/* Wallet Connect Modal */}
      <WalletConnectModal 
        isOpen={walletModalOpen} 
        onClose={() => setWalletModalOpen(false)} 
      />
    </div>
  );
}
