// Global type declarations for Bitcoin wallet providers

interface UnisatWallet {
  requestAccounts: () => Promise<string[]>;
  getPublicKey: () => Promise<string>;
  getBalance: () => Promise<{ confirmed: number; unconfirmed: number; total: number }>;
  getNetwork: () => Promise<"livenet" | "testnet">;
  signMessage: (message: string) => Promise<string>;
  sendBitcoin: (toAddress: string, satoshis: number) => Promise<string>;
}

interface XverseAddress {
  address: string;
  publicKey: string;
  purpose: "payment" | "ordinals";
}

interface XverseResponse {
  result?: {
    addresses?: XverseAddress[];
    signature?: string;
    txid?: string;
  };
}

interface XverseProvider {
  request: (method: string, params?: Record<string, unknown>) => Promise<XverseResponse>;
}

interface XverseProviders {
  BitcoinProvider?: XverseProvider;
}

interface LeatherAddress {
  address: string;
  type: "p2wpkh" | "p2tr" | "p2sh" | "p2pkh";
}

interface LeatherResponse {
  result?: {
    addresses: LeatherAddress[];
    signature?: string;
    txid?: string;
  };
}

interface LeatherProvider {
  request: (method: string, params?: Record<string, unknown>) => Promise<LeatherResponse>;
}

interface OKXBitcoin {
  connect: () => Promise<{ address: string; publicKey: string }>;
  signMessage: (message: string) => Promise<string>;
  sendBitcoin: (toAddress: string, satoshis: number) => Promise<string>;
}

interface OKXWallet {
  bitcoin?: OKXBitcoin;
}

declare global {
  interface Window {
    unisat?: UnisatWallet;
    XverseProviders?: XverseProviders;
    LeatherProvider?: LeatherProvider;
    btc?: LeatherProvider;
    okxwallet?: OKXWallet;
  }
}

export {};
