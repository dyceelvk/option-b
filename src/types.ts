/**
 * Shared types for the Scraypr static UI.
 * Mirrors the domain vocabulary of the Next.js app (markets, risk bands, tiers)
 * so screens can be ported back one by one.
 */

export type TeamCode =
  | "MUN"
  | "ARS"
  | "CHE"
  | "LIV"
  | "MCI"
  | "TOT"
  | "BAY"
  | "BVB"
  | "RMA"
  | "BAR"
  | "INT"
  | "MIL"
  | "PSG"
  | "JUV";

export type LeagueId =
  | "premier-league"
  | "laliga"
  | "serie-a"
  | "bundesliga"
  | "ligue-1"
  | "ucl"
  | "uel";

export type ScreenId =
  | "welcome"
  | "picks"
  | "explore"
  | "fixtures"
  | "match"
  | "slip"
  | "chat"
  | "rewards"
  | "premium"
  | "account"
  | "uikit";

export type MarketId =
  | "HOME_WIN"
  | "DRAW"
  | "AWAY_WIN"
  | "OVER_2_5"
  | "UNDER_2_5"
  | "BTTS_YES"
  | "BTTS_NO";

export type RiskBand = "Low" | "Moderate" | "Elevated" | "High" | "Very High";

export type CodeTier = "sure" | "value" | "moonshot";

export type PlanId = "starter" | "premium" | "elite";

export interface MarketDefinition {
  id: MarketId;
  label: string;
  short: string;
  group: "1X2" | "Goals" | "Both Teams";
}

export interface SlipLeg {
  /** `${matchId}:${marketId}` */
  id: string;
  matchId: string;
  marketId: MarketId;
}

export interface PricedLeg extends SlipLeg {
  matchLabel: string;
  leagueName: string;
  leagueId: LeagueId;
  kickoff: string;
  marketLabel: string;
  odds: number;
  /** Model probability, 0..1 */
  probability: number;
  confidence: number;
  reason: string;
}

export interface LedgerEntry {
  id: string;
  action: string;
  note: string;
  points: number;
  at: string;
}

export interface Toast {
  id: number;
  title: string;
  detail?: string;
  tone?: "default" | "points" | "success" | "warn";
}

export interface UserPrediction {
  id: number;
  matchId: string;
  matchTitle: string;
  leagueName: string;
  kickoff: string;
  pickedLabel: string;
  predictedScore: string;
  confidence: number;
  status: "open" | "won" | "lost";
  points: number;
}
