/**
 * Points, coins and payouts — constants mirrored from `points.ts` / `rewards.ts`
 * in the Next.js app. Points are loyalty, not money.
 */

import type { LedgerEntry } from "../types";

export const WELCOME_POINTS = 500;
export const SIGNUP_COINS = 1000;
export const COINS_PER_NAIRA = 10;
export const COINS_UNLOCK_BETS = 100;
export const POINTS_PER_WIN = 150;
export const PAYOUT_THRESHOLD_POINTS = 2000;

export type PointAction =
  | "daily_open"
  | "pick_made"
  | "match_saved"
  | "slip_shared"
  | "chat_message"
  | "watch_match"
  | "ai_analysis"
  | "profile_complete"
  | "community_reaction";

export const POINT_RULES: Record<PointAction, { points: number; dailyCap: number; label: string; hint: string }> = {
  daily_open: { points: 25, dailyCap: 1, label: "Daily opener", hint: "Open the app on a new day" },
  pick_made: { points: 40, dailyCap: 5, label: "Make a pick", hint: "Lock a prediction on any fixture" },
  match_saved: { points: 15, dailyCap: 5, label: "Save a match", hint: "Bookmark a fixture to watch" },
  slip_shared: { points: 30, dailyCap: 3, label: "Share a slip", hint: "Send a booking code to a friend" },
  chat_message: { points: 5, dailyCap: 20, label: "Community chat", hint: "Post in a matchday room" },
  watch_match: { points: 10, dailyCap: 3, label: "Watch a match", hint: "Open a live watch link" },
  ai_analysis: { points: 10, dailyCap: 5, label: "Ask the AI analyst", hint: "Read a full match breakdown" },
  profile_complete: { points: 100, dailyCap: 1, label: "Complete your profile", hint: "Add a name, handle and bank" },
  community_reaction: { points: 3, dailyCap: 10, label: "React to a post", hint: "Fire, clap or laugh in chat" },
};

export const RANKS = [
  { label: "Rookie", at: 0 },
  { label: "Supporter", at: 1_000 },
  { label: "Analyst", at: 2_500 },
  { label: "Sharp", at: 5_000 },
  { label: "Elite", at: 10_000 },
  { label: "Legend", at: 25_000 },
];

export function rankFor(value: number) {
  let current = RANKS[0];
  let next: (typeof RANKS)[number] | null = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (value >= RANKS[i].at) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }
  const floor = current.at;
  const ceiling = next?.at ?? current.at;
  const progress = next ? Math.min(1, Math.max(0, (value - floor) / (ceiling - floor))) : 1;
  return {
    rankLabel: current.label,
    nextRank: next ? { label: next.label, at: next.at, remaining: Math.max(0, next.at - value) } : null,
    progress,
    floor,
    ceiling,
  };
}

export const INITIAL_LEDGER: LedgerEntry[] = [
  { id: "l-1", action: "daily_open", note: "Daily opener", points: 25, at: "Today, 09:02" },
  { id: "l-2", action: "ai_analysis", note: "AI analysis read — Man United v Arsenal", points: 10, at: "Today, 09:04" },
  { id: "l-3", action: "pick_made", note: "Pick locked — Man United Win", points: 40, at: "Today, 09:06" },
  { id: "l-4", action: "match_saved", note: "Saved Real Madrid v Barcelona", points: 15, at: "Yesterday" },
  { id: "l-5", action: "slip_shared", note: "Shared Sure 2 code", points: 30, at: "Yesterday" },
  { id: "l-6", action: "chat_message", note: "Community chat ×4", points: 20, at: "Yesterday" },
  { id: "l-7", action: "welcome", note: "Welcome bonus", points: WELCOME_POINTS, at: "2 days ago" },
];

export const INITIAL_TODAY: Partial<Record<PointAction, number>> = {
  daily_open: 1,
  ai_analysis: 1,
  pick_made: 1,
};

export const PAYOUT_BANKS = [
  "Access Bank",
  "GTBank",
  "Zenith Bank",
  "First Bank",
  "UBA",
  "Kuda",
  "OPay",
  "Moniepoint",
];

export const PAYOUT_HISTORY = [
  { id: "p-1", amount: 2500, bank: "GTBank", status: "Paid", at: "12 Nov" },
  { id: "p-2", amount: 2000, bank: "Kuda", status: "Paid", at: "28 Oct" },
];

export const REWARD_ACCOUNT = {
  coins: 1000,
  coinsUnlocked: false,
  betsPlayed: 37,
  betsWon: 21,
};

export const coinsToNaira = (coins: number) => Math.floor(coins / COINS_PER_NAIRA);
