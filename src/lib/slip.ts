/**
 * Slip maths — a faithful port of the app's `booking-slip.ts` helpers so the
 * static UI computes the same numbers the server would. Dependency-free.
 */

import { SCRAYPR_MATCHES, type MatchData } from "../data/scraypr-data";
import type { MarketDefinition, MarketId, PricedLeg, RiskBand } from "../types";

export const BOOKMAKER_MARGIN = 0.05;

export const SELECTION_MARKETS: MarketDefinition[] = [
  { id: "HOME_WIN", label: "Home Win", short: "1", group: "1X2" },
  { id: "DRAW", label: "Draw", short: "X", group: "1X2" },
  { id: "AWAY_WIN", label: "Away Win", short: "2", group: "1X2" },
  { id: "OVER_2_5", label: "Over 2.5 Goals", short: "O2.5", group: "Goals" },
  { id: "UNDER_2_5", label: "Under 2.5 Goals", short: "U2.5", group: "Goals" },
  { id: "BTTS_YES", label: "Both Teams To Score — Yes", short: "BTTS Y", group: "Both Teams" },
  { id: "BTTS_NO", label: "Both Teams To Score — No", short: "BTTS N", group: "Both Teams" },
];

export const MARKET_BY_ID = Object.fromEntries(
  SELECTION_MARKETS.map((m) => [m.id, m])
) as Record<MarketId, MarketDefinition>;

export function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function toOdds(value: string | number | null | undefined): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function matchById(id: string): MatchData | undefined {
  return SCRAYPR_MATCHES.find((m) => m.id === id);
}

/** Model probability (0..100) for one outcome of one match. */
export function modelPercent(match: MatchData, market: MarketId): number {
  switch (market) {
    case "HOME_WIN":
      return match.homeWinProb;
    case "DRAW":
      return match.drawProb;
    case "AWAY_WIN":
      return match.awayWinProb;
    case "OVER_2_5":
      return match.stats.over25Prob;
    case "UNDER_2_5":
      return 100 - match.stats.over25Prob;
    case "BTTS_YES":
      return match.stats.bttsProb;
    case "BTTS_NO":
      return 100 - match.stats.bttsProb;
  }
}

/** Stored price when the feed publishes one, otherwise a model-derived price. */
export function marketOdds(match: MatchData, market: MarketId): number {
  switch (market) {
    case "HOME_WIN":
      return toOdds(match.odds.homeDecimal);
    case "DRAW":
      return toOdds(match.odds.drawDecimal);
    case "AWAY_WIN":
      return toOdds(match.odds.awayDecimal);
    case "OVER_2_5":
      return toOdds(match.odds.over25Decimal);
    case "BTTS_YES":
      return toOdds(match.odds.bttsYesDecimal);
    default: {
      const p = modelPercent(match, market);
      if (p <= 0) return 0;
      return round((100 / p) * (1 - BOOKMAKER_MARGIN), 2);
    }
  }
}

export function isDerivedOdds(_match: MatchData, market: MarketId): boolean {
  return market === "UNDER_2_5" || market === "BTTS_NO";
}

/** Fair price implied by the model, and the edge the bookmaker's price gives. */
export function fairOdds(match: MatchData, market: MarketId): number {
  const p = modelPercent(match, market);
  return p > 0 ? round(100 / p, 2) : 0;
}

export function edgePercent(match: MatchData, market: MarketId): number {
  const fair = fairOdds(match, market);
  const price = marketOdds(match, market);
  if (fair <= 0 || price <= 0) return 0;
  return round(((price - fair) / fair) * 100, 1);
}

/** Everything the UI needs to render one slip leg. */
export function priceLeg(match: MatchData, market: MarketId): PricedLeg {
  const probability = modelPercent(match, market) / 100;
  const def = MARKET_BY_ID[market];
  const pickLabel =
    market === "HOME_WIN"
      ? match.homeShort
      : market === "AWAY_WIN"
        ? match.awayShort
        : market === "DRAW"
          ? "Draw"
          : def.label;
  return {
    id: `${match.id}:${market}`,
    matchId: match.id,
    marketId: market,
    matchLabel: `${match.homeShort} v ${match.awayShort}`,
    leagueName: match.leagueName,
    leagueId: match.leagueId,
    kickoff: match.kickoff,
    marketLabel: pickLabel,
    odds: marketOdds(match, market),
    probability,
    confidence: match.confidencePercent,
    reason: match.keyInsights[0] ?? "",
  };
}

export function combinedOdds(oddsList: number[]): number {
  if (oddsList.length === 0) return 0;
  if (oddsList.some((o) => !Number.isFinite(o) || o <= 1)) return 0;
  return round(oddsList.reduce((acc, o) => acc * o, 1), 2);
}

export function potentialReturn(stake: number, totalOdds: number): number {
  if (!Number.isFinite(stake) || stake <= 0 || totalOdds <= 1) return 0;
  return round(stake * totalOdds, 2);
}

export function potentialProfit(stake: number, totalOdds: number): number {
  const ret = potentialReturn(stake, totalOdds);
  return ret > 0 ? round(ret - stake, 2) : 0;
}

/** Estimated chance every leg lands (independence assumption). */
export function combinedProbability(probabilities: number[]): number {
  if (probabilities.length === 0) return 0;
  const product = probabilities.reduce((acc, p) => acc * p, 1);
  return round(product * 100, 2);
}

export function riskBandFromProbability(probability: number): RiskBand {
  if (probability >= 45) return "Low";
  if (probability >= 25) return "Moderate";
  if (probability >= 12) return "Elevated";
  if (probability >= 5) return "High";
  return "Very High";
}

export function selectionRiskBand(probability: number): RiskBand {
  if (probability >= 60) return "Low";
  if (probability >= 45) return "Moderate";
  if (probability >= 30) return "Elevated";
  if (probability >= 18) return "High";
  return "Very High";
}

export function riskBandClasses(band: RiskBand): { text: string; bg: string; border: string; dot: string } {
  switch (band) {
    case "Low":
      return { text: "text-emerald-300", bg: "bg-emerald-500/12", border: "border-emerald-400/35", dot: "bg-emerald-400" };
    case "Moderate":
      return { text: "text-cyan-300", bg: "bg-cyan-500/12", border: "border-cyan-400/35", dot: "bg-cyan-400" };
    case "Elevated":
      return { text: "text-amber-300", bg: "bg-amber-500/12", border: "border-amber-400/35", dot: "bg-amber-400" };
    case "High":
      return { text: "text-orange-300", bg: "bg-orange-500/12", border: "border-orange-400/35", dot: "bg-orange-400" };
    default:
      return { text: "text-rose-300", bg: "bg-rose-500/12", border: "border-rose-400/35", dot: "bg-rose-400" };
  }
}

/** Deterministic-looking demo booking code. Static preview only — not a real code. */
export function demoBookingCode(seed: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let out = "";
  for (let i = 0; i < 6; i++) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    out += alphabet[Math.abs(h) % alphabet.length];
  }
  return out;
}
