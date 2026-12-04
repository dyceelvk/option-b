/**
 * The Scraypr AI board — a static snapshot of what the prediction engine would
 * return for a matchday. In the real app this comes from `/api/predict`; here
 * every number is derived from the same match model so the UI stays coherent.
 */

import { SCRAYPR_MATCHES, type MatchData } from "./scraypr-data";
import { combinedOdds, combinedProbability, priceLeg, riskBandFromProbability } from "../lib/slip";
import type { CodeTier, MarketId, PricedLeg, RiskBand } from "../types";

export interface BuiltCode {
  id: string;
  tier: CodeTier;
  title: string;
  subtitle: string;
  legs: PricedLeg[];
  combinedOdds: number;
  /** Estimated chance the whole code lands, 0..100. */
  hitChance: number;
  floorConfidence: number;
  returnPer1000: number;
  risk: RiskBand;
  note: string;
}

const SPECS: Record<CodeTier, { title: string; subtitle: string; note: string; legs: [string, MarketId][] }> = {
  sure: {
    title: "Sure 2",
    subtitle: "Two shortest-priced home wins on the board",
    note: "Built from the two highest-probability results. Lowest variance, lowest price.",
    legs: [
      ["mci-tot", "HOME_WIN"],
      ["bay-bvb", "HOME_WIN"],
    ],
  },
  value: {
    title: "Value 3",
    subtitle: "Three legs where model and price agree",
    note: "Balanced risk. Each leg clears the engine's 55% probability floor.",
    legs: [
      ["mun-ars", "HOME_WIN"],
      ["rma-bar", "HOME_WIN"],
      ["mci-tot", "OVER_2_5"],
    ],
  },
  moonshot: {
    title: "Moonshot 5",
    subtitle: "Five legs, long price, small hit chance",
    note: "A lottery ticket by design. Stake what you can afford to lose.",
    legs: [
      ["mun-ars", "HOME_WIN"],
      ["che-liv", "DRAW"],
      ["bay-bvb", "OVER_2_5"],
      ["psg-juv", "HOME_WIN"],
      ["int-mil", "HOME_WIN"],
    ],
  },
};

function buildCode(tier: CodeTier): BuiltCode {
  const spec = SPECS[tier];
  const legs = spec.legs.map(([matchId, market]) => {
    const match = SCRAYPR_MATCHES.find((m) => m.id === matchId);
    if (!match) throw new Error(`Unknown match ${matchId}`);
    return priceLeg(match, market);
  });
  const total = combinedOdds(legs.map((l) => l.odds));
  const hit = combinedProbability(legs.map((l) => l.probability));
  return {
    id: `code-${tier}`,
    tier,
    title: spec.title,
    subtitle: spec.subtitle,
    legs,
    combinedOdds: total,
    hitChance: hit,
    floorConfidence: Math.min(...legs.map((l) => l.confidence)),
    returnPer1000: Math.round(total * 1000),
    risk: riskBandFromProbability(hit),
    note: spec.note,
  };
}

export const AI_CODES: BuiltCode[] = (["sure", "value", "moonshot"] as CodeTier[]).map(buildCode);

export const BOARD_META = {
  generatedAt: "Today, 14:05",
  fixturesAnalysed: SCRAYPR_MATCHES.length,
  marketsRead: 49,
  provider: "Scraypr model v2",
  scanSeconds: 1.8,
};

export const BRIEFING = {
  headline: "Two home wins carry the board. Everything else is price.",
  analysis:
    "The engine de-vigs every market it reads, then checks that 1X2, totals and both-teams markets agree before it trusts a leg. Today the agreement is strongest on Manchester City and Bayern — both priced like favourites and both backed by the model's home xG. The draw in Chelsea v Liverpool is the one place the book and the model disagree, which is why it only appears in the Moonshot.",
  warnings: [
    "Every number here is an estimate derived from live prices. Football has no certainties.",
    "A code that cannot lose does not exist — stake accordingly.",
  ],
};

/** Ranked safest single legs across the whole feed. */
export const SAFEST_LEGS: PricedLeg[] = (
  [
    ["bay-bvb", "OVER_2_5"],
    ["mci-tot", "OVER_2_5"],
    ["rma-bar", "OVER_2_5"],
    ["che-liv", "BTTS_YES"],
    ["mun-ars", "OVER_2_5"],
    ["mci-tot", "HOME_WIN"],
    ["bay-bvb", "HOME_WIN"],
    ["mun-ars", "HOME_WIN"],
    ["int-mil", "HOME_WIN"],
    ["psg-juv", "HOME_WIN"],
  ] as [string, MarketId][]
).map(([matchId, market]) => {
  const match = SCRAYPR_MATCHES.find((m) => m.id === matchId)!;
  return priceLeg(match, market);
});

export interface Forecast {
  match: MatchData;
  scoreline: string;
  expectedGoals: number;
  verdict: string;
  agreement: number;
}

const SCORELINES: Record<string, { score: string; xg: number; agreement: number; verdict: string }> = {
  "mun-ars": {
    score: "2 – 1",
    xg: 3.62,
    agreement: 91,
    verdict: "United's home xG trend and Arsenal's defensive absences point the same way: home win, goals likely.",
  },
  "che-liv": {
    score: "1 – 1",
    xg: 3.57,
    agreement: 74,
    verdict: "Markets disagree. The draw is live at 34% and BTTS is the safer expression of the same read.",
  },
  "mci-tot": {
    score: "3 – 1",
    xg: 3.93,
    agreement: 95,
    verdict: "The cleanest leg on the board. City at home plus a Tottenham high line is a goals environment.",
  },
  "bay-bvb": {
    score: "3 – 1",
    xg: 4.12,
    agreement: 93,
    verdict: "Eight of the last ten Der Klassiker home clashes went to Bayern. The price still lags the model.",
  },
  "rma-bar": {
    score: "2 – 1",
    xg: 3.69,
    agreement: 82,
    verdict: "Real Madrid's unbeaten home run meets Barcelona's away form. Edge is thin — price is fair.",
  },
  "int-mil": {
    score: "2 – 0",
    xg: 3.14,
    agreement: 88,
    verdict: "Inter's defensive block suppresses Milan to 1.09 xG. Home win with a low total.",
  },
  "psg-juv": {
    score: "2 – 1",
    xg: 3.17,
    agreement: 79,
    verdict: "PSG control tempo at home, but Juventus' low block keeps the first hour tight.",
  },
};

export const FORECASTS: Forecast[] = SCRAYPR_MATCHES.map((match) => {
  const s = SCORELINES[match.id] ?? { score: "1 – 1", xg: 2.6, agreement: 75, verdict: "" };
  return {
    match,
    scoreline: s.score,
    expectedGoals: s.xg,
    verdict: s.verdict,
    agreement: s.agreement,
  };
});

/** In-play matches for the live rail. Not part of the modelled board. */
export interface LiveMatch {
  id: string;
  league: string;
  minute: number;
  home: string;
  away: string;
  homeGoals: number;
  awayGoals: number;
  momentum: "home" | "away" | "even";
  xg: [number, number];
}

export const LIVE_MATCHES: LiveMatch[] = [
  { id: "live-1", league: "Serie A", minute: 62, home: "Napoli", away: "Atalanta", homeGoals: 1, awayGoals: 1, momentum: "home", xg: [1.42, 1.08] },
  { id: "live-2", league: "Bundesliga", minute: 78, home: "Leverkusen", away: "Frankfurt", homeGoals: 2, awayGoals: 0, momentum: "home", xg: [2.31, 0.64] },
  { id: "live-3", league: "LaLiga", minute: 34, home: "Villarreal", away: "Real Betis", homeGoals: 0, awayGoals: 1, momentum: "away", xg: [0.71, 1.19] },
  { id: "live-4", league: "Premier League", minute: 51, home: "Newcastle", away: "Aston Villa", homeGoals: 2, awayGoals: 2, momentum: "even", xg: [1.88, 1.76] },
];
