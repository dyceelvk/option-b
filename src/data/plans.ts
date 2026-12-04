/**
 * Plans, limits and payment rails — mirrored from `premium.ts`.
 * A plan only activates from a signature-verified webhook in the real app; this
 * preview lets you walk the flow without charging anything.
 */

import type { PlanId } from "../types";

export const NAIRA_PER_USD = 1550;

export interface Plan {
  id: PlanId;
  name: string;
  priceNgn: number;
  pointsPrice: number;
  tagline: string;
  aiRequestsPerDay: number;
  entitlements: string[];
  highlight?: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  starter: {
    id: "starter",
    name: "Starter",
    priceNgn: 0,
    pointsPrice: 0,
    tagline: "Everything that keeps the lights on.",
    aiRequestsPerDay: 10,
    entitlements: [
      "10 AI analyst requests a day",
      "3 AI slip codes a day (Sure tier)",
      "Fixtures, form and head-to-head",
      "Save matches and build slips",
      "Community chat",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    priceNgn: 2_500,
    pointsPrice: 12_000,
    tagline: "The full engine, every market, no waiting.",
    aiRequestsPerDay: 100,
    highlight: true,
    entitlements: [
      "100 AI analyst requests a day",
      "All slip codes — Sure, Value and Moonshot",
      "Full Value Engine (edge %, Kelly stake, closing-line estimate)",
      "Injury, suspension and lineup alerts",
      "Match watch links and live scores",
      "2× points on every action",
      "No ads, priority support",
    ],
  },
  elite: {
    id: "elite",
    name: "Elite",
    priceNgn: 9_000,
    pointsPrice: 42_000,
    tagline: "For people who treat this like a job.",
    aiRequestsPerDay: 500,
    entitlements: [
      "500 AI analyst requests a day",
      "Everything in Premium",
      "Custom code builder (choose legs, risk band, target odds)",
      "60-minute early access to every code",
      "CSV export of picks and results",
      "3× points on every action",
      "Direct analyst desk",
    ],
  },
};

export const PLAN_ORDER: PlanId[] = ["starter", "premium", "elite"];

export interface PlanLimits {
  aiRequestsPerDay: number;
  slipCodesPerDay: number;
  allowedTiers: Array<"sure" | "value" | "moonshot">;
  valueEngine: boolean;
  lineups: boolean;
  customBuilder: boolean;
  earlyAccessMinutes: number;
  pointsMultiplier: number;
  csvExport: boolean;
  payoutFromPoints: number;
  analystDesk: boolean;
}

export const LIMITS: Record<PlanId, PlanLimits> = {
  starter: {
    aiRequestsPerDay: 10,
    slipCodesPerDay: 3,
    allowedTiers: ["sure"],
    valueEngine: false,
    lineups: false,
    customBuilder: false,
    earlyAccessMinutes: 0,
    pointsMultiplier: 1,
    csvExport: false,
    payoutFromPoints: 2_000,
    analystDesk: false,
  },
  premium: {
    aiRequestsPerDay: 100,
    slipCodesPerDay: 25,
    allowedTiers: ["sure", "value", "moonshot"],
    valueEngine: true,
    lineups: true,
    customBuilder: false,
    earlyAccessMinutes: 0,
    pointsMultiplier: 2,
    csvExport: false,
    payoutFromPoints: 1_000,
    analystDesk: false,
  },
  elite: {
    aiRequestsPerDay: 500,
    slipCodesPerDay: 100,
    allowedTiers: ["sure", "value", "moonshot"],
    valueEngine: true,
    lineups: true,
    customBuilder: true,
    earlyAccessMinutes: 60,
    pointsMultiplier: 3,
    csvExport: true,
    payoutFromPoints: 500,
    analystDesk: true,
  },
};

export interface Rail {
  id: "korapay" | "crypto" | "points";
  name: string;
  provider: string;
  methods: string[];
  note: string;
  settlement: string;
}

export const RAILS: Rail[] = [
  {
    id: "korapay",
    name: "Card · Transfer · USSD",
    provider: "Korapay",
    methods: ["Card", "Bank transfer", "USSD", "Pay with bank"],
    note: "Charged in naira. Activation waits for the signed webhook.",
    settlement: "Instant – 2 min",
  },
  {
    id: "crypto",
    name: "Crypto",
    provider: "NOWPayments",
    methods: ["USDT-TRC20", "USDC", "BTC", "ETH"],
    note: "Invoice priced in USD at ₦1,550 per dollar. IPN-verified.",
    settlement: "1 – 15 min",
  },
  {
    id: "points",
    name: "Points",
    provider: "Internal ledger",
    methods: ["Loyalty points"],
    note: "Deliberately poor value versus cash — points are for playing, not paying.",
    settlement: "Instant",
  },
];

export const COMPARISON: { label: string; key: keyof PlanLimits | "tiers" }[] = [
  { label: "AI analyst requests / day", key: "aiRequestsPerDay" },
  { label: "Slip codes / day", key: "slipCodesPerDay" },
  { label: "Code tiers", key: "tiers" },
  { label: "Value Engine", key: "valueEngine" },
  { label: "Lineup alerts", key: "lineups" },
  { label: "Custom code builder", key: "customBuilder" },
  { label: "Early access", key: "earlyAccessMinutes" },
  { label: "Points multiplier", key: "pointsMultiplier" },
  { label: "CSV export", key: "csvExport" },
  { label: "Payout from", key: "payoutFromPoints" },
  { label: "Analyst desk", key: "analystDesk" },
];
