"use client";

// Bitcoin Wallet Integration
// Supports Unisat, Xverse, Leather (Hiro), and other Bitcoin wallets
// Types are defined in types/bitcoin-wallets.d.ts

export type WalletType = "unisat" | "xverse" | "leather" | "okx" | null;

export interface WalletInfo {
  type: WalletType;
  address: string;
  publicKey?: string;
  balance: number; // in satoshis
  network: "mainnet" | "testnet";
}

export interface WalletProvider {
  name: string;
  icon: string;
  detect: () => boolean;
  connect: () => Promise<WalletInfo | null>;
  getBalance: (address: string) => Promise<number>;
  signMessage: (message: string) => Promise<string>;
  sendBitcoin: (toAddress: string, satoshis: number) => Promise<string>;
}

// Check if we're in the browser
const isBrowser = typeof window !== "undefined";

// Detect available wallets
export function detectWallets(): { type: WalletType; name: string; available: boolean }[] {
  if (!isBrowser) return [];

  return [
    {
      type: "unisat",
      name: "Unisat Wallet",
      available: !!window.unisat,
    },
    {
      type: "xverse",
      name: "Xverse Wallet",
      available: !!window.XverseProviders?.BitcoinProvider,
    },
    {
      type: "leather",
      name: "Leather (Hiro) Wallet",
      available: !!window.LeatherProvider || !!window.btc,
    },
    {
      type: "okx",
      name: "OKX Wallet",
      available: !!window.okxwallet?.bitcoin,
    },
  ];
}

// Connect to Unisat Wallet
async function connectUnisat(): Promise<WalletInfo | null> {
  if (!isBrowser) return null;
  
  const unisat = window.unisat;
  if (!unisat) throw new Error("Unisat wallet not found");

  try {
    const accounts = await unisat.requestAccounts();
    if (!accounts || accounts.length === 0) throw new Error("No accounts found");

    const address = accounts[0];
    const publicKey = await unisat.getPublicKey();
    const balance = await unisat.getBalance();
    const network = await unisat.getNetwork();

    return {
      type: "unisat",
      address,
      publicKey,
      balance: balance.confirmed || 0,
      network: network === "livenet" ? "mainnet" : "testnet",
    };
  } catch (error) {
    console.error("Unisat connection error:", error);
    throw error;
  }
}

// Connect to Xverse Wallet
async function connectXverse(): Promise<WalletInfo | null> {
  if (!isBrowser) return null;
  
  const xverse = window.XverseProviders?.BitcoinProvider;
  if (!xverse) throw new Error("Xverse wallet not found");

  try {
    const response = await xverse.request("getAccounts", {
      purposes: ["payment"],
      message: "Connect to ChessBet",
    });

    if (!response?.result?.addresses?.length) {
      throw new Error("No addresses found");
    }

    const paymentAddress = response.result.addresses.find(
      (addr) => addr.purpose === "payment"
    );

    if (!paymentAddress) throw new Error("No payment address found");

    // Fetch balance from API
    const balance = await fetchBalanceFromAPI(paymentAddress.address);

    return {
      type: "xverse",
      address: paymentAddress.address,
      publicKey: paymentAddress.publicKey,
      balance,
      network: "mainnet",
    };
  } catch (error) {
    console.error("Xverse connection error:", error);
    throw error;
  }
}

// Connect to Leather (Hiro) Wallet
async function connectLeather(): Promise<WalletInfo | null> {
  if (!isBrowser) return null;
  
  const leather = window.LeatherProvider || window.btc;
  if (!leather) throw new Error("Leather wallet not found");

  try {
    const response = await leather.request("getAddresses");
    
    if (!response?.result?.addresses?.length) {
      throw new Error("No addresses found");
    }

    // Find native segwit address (starts with bc1)
    const nativeSegwit = response.result.addresses.find(
      (addr) => addr.type === "p2wpkh"
    );

    const address = nativeSegwit?.address || response.result.addresses[0].address;
    const balance = await fetchBalanceFromAPI(address);

    return {
      type: "leather",
      address,
      balance,
      network: "mainnet",
    };
  } catch (error) {
    console.error("Leather connection error:", error);
    throw error;
  }
}

// Connect to OKX Wallet
async function connectOKX(): Promise<WalletInfo | null> {
  if (!isBrowser) return null;
  
  const okx = window.okxwallet?.bitcoin;
  if (!okx) throw new Error("OKX wallet not found");

  try {
    const result = await okx.connect();
    const address = result.address;
    const publicKey = result.publicKey;
    
    const balance = await fetchBalanceFromAPI(address);

    return {
      type: "okx",
      address,
      publicKey,
      balance,
      network: "mainnet",
    };
  } catch (error) {
    console.error("OKX connection error:", error);
    throw error;
  }
}

// Fetch balance from Blockchain.info API
async function fetchBalanceFromAPI(address: string): Promise<number> {
  try {
    const response = await fetch(`/api/btc-balance?address=${address}`);
    const data = await response.json();
    return data.balance || 0;
  } catch {
    return 0;
  }
}

// Main connect function
export async function connectWallet(type: WalletType): Promise<WalletInfo | null> {
  switch (type) {
    case "unisat":
      return connectUnisat();
    case "xverse":
      return connectXverse();
    case "leather":
      return connectLeather();
    case "okx":
      return connectOKX();
    default:
      return null;
  }
}

// Sign a message with the connected wallet
export async function signMessage(walletType: WalletType, message: string): Promise<string> {
  if (!isBrowser) throw new Error("Not in browser");

  switch (walletType) {
    case "unisat": {
      const unisat = window.unisat;
      if (!unisat) throw new Error("Unisat wallet not found");
      return await unisat.signMessage(message);
    }
    case "xverse": {
      const xverse = window.XverseProviders?.BitcoinProvider;
      if (!xverse) throw new Error("Xverse wallet not found");
      const response = await xverse.request("signMessage", {
        message,
        address: "", // Will use connected address
      });
      return response.result?.signature || "";
    }
    case "leather": {
      const leather = window.LeatherProvider || window.btc;
      if (!leather) throw new Error("Leather wallet not found");
      const response = await leather.request("signMessage", {
        message,
        paymentType: "p2wpkh",
      });
      return response.result?.signature || "";
    }
    case "okx": {
      const okx = window.okxwallet?.bitcoin;
      if (!okx) throw new Error("OKX wallet not found");
      return await okx.signMessage(message);
    }
    default:
      throw new Error("No wallet connected");
  }
}

// Send Bitcoin transaction
export async function sendBitcoin(
  walletType: WalletType,
  toAddress: string,
  satoshis: number
): Promise<string> {
  if (!isBrowser) throw new Error("Not in browser");

  switch (walletType) {
    case "unisat": {
      const unisat = window.unisat;
      if (!unisat) throw new Error("Unisat wallet not found");
      return await unisat.sendBitcoin(toAddress, satoshis);
    }
    case "xverse": {
      const xverse = window.XverseProviders?.BitcoinProvider;
      if (!xverse) throw new Error("Xverse wallet not found");
      const response = await xverse.request("sendTransfer", {
        recipients: [{ address: toAddress, amount: satoshis }],
      });
      return (response.result as { txid?: string })?.txid || "";
    }
    case "leather": {
      const leather = window.LeatherProvider || window.btc;
      if (!leather) throw new Error("Leather wallet not found");
      const response = await leather.request("sendTransfer", {
        recipients: [{ address: toAddress, amount: satoshis }],
      });
      return response.result?.txid || "";
    }
    case "okx": {
      const okx = window.okxwallet?.bitcoin;
      if (!okx) throw new Error("OKX wallet not found");
      return await okx.sendBitcoin(toAddress, satoshis);
    }
    default:
      throw new Error("No wallet connected");
  }
}

// Get balance for connected wallet
export async function getWalletBalance(walletType: WalletType, address: string): Promise<number> {
  if (walletType === "unisat") {
    const unisat = window.unisat;
    if (!unisat) return 0;
    const balance = await unisat.getBalance();
    return balance.confirmed || 0;
  }
  
  // For other wallets, use API
  return fetchBalanceFromAPI(address);
}
