import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBTC(satoshis: number): string {
  const btc = satoshis / 100000000;
  return btc.toFixed(4);
}

export function formatUSD(btc: number, btcPrice: number): string {
  return (btc * btcPrice).toFixed(2);
}
