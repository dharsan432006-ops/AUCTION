import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function formatCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  return `₹${(amount / 1000).toFixed(0)}K`;
}

export function parseOvers(balls: number): number {
  const overs = Math.floor(balls / 6);
  const remaining = balls % 6;
  return overs + remaining / 10;
}

export function calculateOvers(overs: number): number {
  const full = Math.floor(overs);
  const part = (overs - full) * 10;
  return full * 6 + part;
}

export function calculateStrikeRate(runs: number, balls: number): number {
  if (balls === 0) return 0;
  return (runs / balls) * 100;
}

export function calculateEconomy(runs: number, balls: number): number {
  if (balls === 0) return 0;
  return (runs / balls) * 6;
}

export function calculateAverage(runs: number, dismissals: number): number {
  if (dismissals === 0) return runs;
  return runs / dismissals;
}
