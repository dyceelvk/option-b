/**
 * Chat data — the Scraypr AI analyst (scripted, static) and community rooms.
 * The real app calls `/api/ai/chat`; here replies are generated locally from
 * the same board so the conversation always matches what the UI shows.
 */

import { AI_CODES, FORECASTS, type BuiltCode } from "./board";
import { SCRAYPR_MATCHES } from "./scraypr-data";
import { naira } from "../lib/format";

export type ChatStepKind = "scan" | "count" | "shortlist" | "analysis" | "code";

export interface ChatStep {
  kind: ChatStepKind;
  label: string;
  detail: string;
}

export interface AiMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  time: string;
  steps?: ChatStep[];
  fixtures?: { matchId: string; pick: string; odds: number; probability: number }[];
  code?: BuiltCode;
  stake?: number;
  followUps?: string[];
}

export const AI_PROMPTS = [
  "How many games dey today?",
  "Get me 2 sure odds to play with 4k",
  "Give me a code that turns 1k to 10k",
  "Analyse Arsenal today",
];

export const AI_FOLLOW_UPS = ["Other games", "Make it 3 legs", "Analyse the first match", "Explain the risk"];

const now = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const AI_INITIAL: AiMessage[] = [
  {
    id: "ai-0",
    role: "ai",
    time: "09:00",
    text:
      "Omo, I'm Scraypr AI. I read the board myself — fixtures, prices, the lot — then tell you what I actually like and why. Ask me for a code and I'll hand you the booking code.",
    steps: [
      { kind: "scan", label: "Board scanned", detail: "7 fixtures · 49 markets" },
      { kind: "shortlist", label: "Shortlist ready", detail: "3 codes built" },
    ],
    followUps: AI_PROMPTS,
  },
];

function parseAmount(text: string): number | null {
  const m = text.match(/(?:₦|n)?\s*(\d+(?:[.,]\d+)?)\s*(k|m)?/i);
  if (!m) return null;
  const base = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base) || base < 100) return null;
  const mult = m[2]?.toLowerCase() === "k" ? 1_000 : m[2]?.toLowerCase() === "m" ? 1_000_000 : 1;
  return base * mult;
}

function codeByLegs(legs: number): BuiltCode {
  if (legs <= 2) return AI_CODES[0];
  if (legs === 3) return AI_CODES[1];
  return AI_CODES[2];
}

export function aiReply(prompt: string): AiMessage {
  const text = prompt.toLowerCase();
  const id = `ai-${Math.random().toString(36).slice(2, 9)}`;

  // ── Count ────────────────────────────────────────────────────────────────
  if (/(how many|how much|count|number of).*(game|match|fixture)/.test(text) || text.includes("other games")) {
    const today = SCRAYPR_MATCHES.filter((m) => m.dayBucket === "today").length;
    const tomorrow = SCRAYPR_MATCHES.filter((m) => m.dayBucket === "tomorrow").length;
    const week = SCRAYPR_MATCHES.filter((m) => m.dayBucket === "week").length;
    return {
      id,
      role: "ai",
      time: now(),
      steps: [
        { kind: "scan", label: "Scanning the board", detail: "SportyBet feed" },
        { kind: "count", label: "Counting priced fixtures", detail: `${SCRAYPR_MATCHES.length} found` },
      ],
      text: `I counted ${SCRAYPR_MATCHES.length} priced fixtures on the board: ${today} today, ${tomorrow} tomorrow and ${week} later this week. Tell me how many odds you want and your budget, and I'll build the code.`,
      fixtures: SCRAYPR_MATCHES.slice(0, 4).map((m) => ({
        matchId: m.id,
        pick: `${m.homeShort} v ${m.awayShort}`,
        odds: Number(m.odds.homeDecimal),
        probability: m.homeWinProb,
      })),
      followUps: ["Get me 2 sure odds to play with 4k", "Make it 3 legs", "Analyse the first match"],
    };
  }

  // ── Analyse a team ───────────────────────────────────────────────────────
  const team = SCRAYPR_MATCHES.find(
    (m) => text.includes(m.homeShort.toLowerCase()) || text.includes(m.awayShort.toLowerCase()) || text.includes(m.homeTeam.toLowerCase()) || text.includes(m.awayTeam.toLowerCase())
  );
  if (team && /(analyse|analyze|analysis|predict|chance|who|win|form)/.test(text)) {
    const f = FORECASTS.find((x) => x.match.id === team.id);
    const lean = team.homeWinProb >= team.awayWinProb ? `${team.homeShort} win` : `${team.awayShort} win`;
    return {
      id,
      role: "ai",
      time: now(),
      steps: [
        { kind: "scan", label: "Reading markets", detail: team.leagueName },
        { kind: "analysis", label: "Model vs price", detail: `${f?.agreement ?? 80}% agreement` },
      ],
      text: `${team.homeShort} v ${team.awayShort} at ${team.venue}. The model gives ${team.homeShort} ${team.homeWinProb}%, the draw ${team.drawProb}% and ${team.awayShort} ${team.awayWinProb}%. ${f?.verdict ?? ""} My lean is ${lean}; the model's full call is "${team.recommendedPick}".`,
      fixtures: [
        {
          matchId: team.id,
          pick: team.recommendedPick,
          odds: Number(team.odds.homeDecimal),
          probability: Math.max(team.homeWinProb, team.awayWinProb),
        },
      ],
      followUps: ["Get me 2 sure odds to play with 4k", "Explain the risk", "How many games dey today?"],
    };
  }

  // ── Code ─────────────────────────────────────────────────────────────────
  if (/(code|book|booking|slip|acca|odds|bet|play|stake|ticket|legs?|sure|turns?|to \d)/.test(text)) {
    const legMatch = text.match(/(\d+)\s*(?:leg|odds|sure|game)/);
    const legs = legMatch ? Number(legMatch[1]) : text.includes("3") ? 3 : text.includes("turn") || text.includes("10k") ? 5 : 2;
    const code = codeByLegs(legs);
    const stake = parseAmount(text) ?? 1000;
    const ret = Math.round(stake * code.combinedOdds);
    return {
      id,
      role: "ai",
      time: now(),
      steps: [
        { kind: "scan", label: "Scanning the board", detail: `${SCRAYPR_MATCHES.length} fixtures` },
        { kind: "shortlist", label: "Ranking the safest legs", detail: `${code.legs.length} cleared the floor` },
        { kind: "code", label: "Code assembled", detail: `${code.combinedOdds.toFixed(2)} total odds` },
      ],
      text: `I went through every priced fixture and built a ${code.legs.length}-leg from the legs that clear the engine's floor. ${naira(stake)} returns about ${naira(ret)} if it lands — that's an estimated ${code.hitChance.toFixed(0)}% hit chance, not a promise.`,
      code,
      stake,
      followUps: ["Explain the risk", "Make it 3 legs", "Other games"],
    };
  }

  // ── Explain risk ─────────────────────────────────────────────────────────
  if (text.includes("risk")) {
    return {
      id,
      role: "ai",
      time: now(),
      steps: [{ kind: "analysis", label: "Risk read", detail: "Independence assumption" }],
      text:
        "Every leg multiplies the risk. Two 72% legs land together about 52% of the time; five legs at 65% land together about 12% of the time. That's why the Sure code is short and the Moonshot is priced like a lottery ticket. I never call anything certain — if a code cannot lose, it does not exist.",
      followUps: ["Get me 2 sure odds to play with 4k", "Give me a code that turns 1k to 10k"],
    };
  }

  // ── Fallback ─────────────────────────────────────────────────────────────
  return {
    id,
    role: "ai",
    time: now(),
    steps: [{ kind: "scan", label: "Board scanned", detail: `${SCRAYPR_MATCHES.length} fixtures · 49 markets` }],
    text:
      "I can count the games, break down any fixture, or build you a code. Tell me the number of legs and your budget — e.g. \"2 sure odds with 4k\" or \"a code that turns 1k to 10k\".",
    followUps: AI_PROMPTS,
  };
}

/* ───────────────────────────── Community ───────────────────────────── */

export interface Room {
  id: string;
  name: string;
  handle: string;
  description: string;
  members: number;
  online: number;
  tag: string;
  accent: string;
}

export interface CommunityMessage {
  id: string;
  roomId: string;
  author: string;
  handle: string;
  initials: string;
  accent: string;
  role: "you" | "member" | "mod" | "ai";
  text: string;
  time: string;
  reactions: { emoji: string; count: number; reacted?: boolean }[];
}

export const ROOMS: Room[] = [
  {
    id: "lounge",
    name: "Matchday Lounge",
    handle: "@scraypr_live",
    description: "The main room. Kick-off chat, last-minute lineup news.",
    members: 4820,
    online: 142,
    tag: "Official",
    accent: "from-cyan-400 via-blue-500 to-violet-600",
  },
  {
    id: "pl",
    name: "Premier League",
    handle: "@scraypr_pl",
    description: "England · xG talk, price moves, team news.",
    members: 2310,
    online: 67,
    tag: "League",
    accent: "from-violet-500 to-indigo-600",
  },
  {
    id: "laliga",
    name: "LaLiga",
    handle: "@scraypr_laliga",
    description: "Spain · possession metrics and El Clásico build-up.",
    members: 1490,
    online: 38,
    tag: "League",
    accent: "from-rose-500 to-orange-500",
  },
  {
    id: "seriea",
    name: "Serie A",
    handle: "@scraypr_seriea",
    description: "Italy · defensive blocks, low totals, derby days.",
    members: 1180,
    online: 29,
    tag: "League",
    accent: "from-sky-500 to-blue-600",
  },
  {
    id: "doctors",
    name: "Slip Doctors",
    handle: "@scraypr_slipdocs",
    description: "Post your slip, get it torn apart before kick-off.",
    members: 960,
    online: 21,
    tag: "Workshop",
    accent: "from-emerald-400 to-teal-600",
  },
];

export const INITIAL_COMMUNITY: CommunityMessage[] = [
  {
    id: "c-1",
    roomId: "lounge",
    author: "Scraypr AI",
    handle: "@scraypr_ai",
    initials: "AI",
    accent: "from-cyan-400 via-blue-500 to-violet-600",
    role: "ai",
    text: "Board is live: 7 fixtures, 49 markets, 3 codes built. City and Bayern are the cleanest legs today.",
    time: "14:05",
    reactions: [
      { emoji: "🔥", count: 24 },
      { emoji: "👏", count: 11 },
    ],
  },
  {
    id: "c-2",
    roomId: "lounge",
    author: "Alex Mercer",
    handle: "@alex_xG",
    initials: "AM",
    accent: "from-violet-500 to-indigo-600",
    role: "mod",
    text: "United at 65% with the injury list Arsenal have is the one. I'm on Home Win + Over 2.5.",
    time: "14:08",
    reactions: [
      { emoji: "🔥", count: 9, reacted: true },
      { emoji: "😂", count: 2 },
    ],
  },
  {
    id: "c-3",
    roomId: "lounge",
    author: "Tobi",
    handle: "@tobi_bets",
    initials: "TB",
    accent: "from-amber-400 to-orange-500",
    role: "member",
    text: "Chelsea-Liverpool draw at 3.15 is calling me but I know it will hurt 😂",
    time: "14:11",
    reactions: [{ emoji: "😂", count: 7 }],
  },
  {
    id: "c-4",
    roomId: "lounge",
    author: "Zainab",
    handle: "@zee_sharp",
    initials: "ZS",
    accent: "from-emerald-400 to-teal-600",
    role: "member",
    text: "Loaded the Sure 2 code. Small odds, small stress. That's the whole point.",
    time: "14:16",
    reactions: [
      { emoji: "👏", count: 5 },
      { emoji: "🔥", count: 3 },
    ],
  },
  {
    id: "c-5",
    roomId: "pl",
    author: "Alex Mercer",
    handle: "@alex_xG",
    initials: "AM",
    accent: "from-violet-500 to-indigo-600",
    role: "mod",
    text: "City's home xG over the last five is 2.75. Tottenham's high line is not surviving that.",
    time: "13:52",
    reactions: [{ emoji: "🔥", count: 12 }],
  },
  {
    id: "c-6",
    roomId: "pl",
    author: "Dee",
    handle: "@dee_pl",
    initials: "DE",
    accent: "from-sky-400 to-blue-600",
    role: "member",
    text: "Team news: Arsenal's back four is patched together again. No Gabriel, no Timber.",
    time: "14:02",
    reactions: [{ emoji: "👏", count: 6 }],
  },
  {
    id: "c-7",
    roomId: "laliga",
    author: "Elena Silva",
    handle: "@elena_picks",
    initials: "ES",
    accent: "from-rose-500 to-purple-600",
    role: "mod",
    text: "Real Madrid 55% at the Bernabéu. Price is fair, not generous — I'd rather take BTTS at 1.57.",
    time: "13:40",
    reactions: [{ emoji: "🔥", count: 8 }],
  },
  {
    id: "c-8",
    roomId: "seriea",
    author: "Marco Rossi",
    handle: "@seriea_marco",
    initials: "MR",
    accent: "from-blue-500 to-cyan-500",
    role: "mod",
    text: "Inter concede 0.65 a game at San Siro. Milan get 1.09 xG on the model. Under 3.5 is the angle.",
    time: "13:25",
    reactions: [{ emoji: "👏", count: 4 }],
  },
  {
    id: "c-9",
    roomId: "doctors",
    author: "Kunle",
    handle: "@kunle_codes",
    initials: "KU",
    accent: "from-amber-400 to-rose-500",
    role: "member",
    text: "Rate my slip: City, Bayern, Inter, PSG, Real Madrid. 5 legs, ₦2,000. Am I cooked?",
    time: "14:09",
    reactions: [{ emoji: "😂", count: 6 }],
  },
  {
    id: "c-10",
    roomId: "doctors",
    author: "Zainab",
    handle: "@zee_sharp",
    initials: "ZS",
    accent: "from-emerald-400 to-teal-600",
    role: "member",
    text: "Cooked. Five legs at ~60% each is roughly 8%. Drop Real Madrid and it's a different conversation.",
    time: "14:12",
    reactions: [
      { emoji: "🔥", count: 10 },
      { emoji: "👏", count: 4 },
    ],
  },
];
