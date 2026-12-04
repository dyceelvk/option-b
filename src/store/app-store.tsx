import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AI_CODES, type BuiltCode } from "../data/board";
import { POINT_RULES, INITIAL_LEDGER, INITIAL_TODAY, type PointAction } from "../data/rewards";
import { LIMITS } from "../data/plans";
import { SCRAYPR_MATCHES } from "../data/scraypr-data";
import { combinedOdds, combinedProbability, demoBookingCode, matchById, priceLeg, riskBandFromProbability } from "../lib/slip";
import { uid } from "../lib/format";
import type { LeagueId, LedgerEntry, MarketId, PlanId, PricedLeg, ScreenId, SlipLeg, Toast, UserPrediction } from "../types";

export type MatchTab = "analysis" | "stats" | "odds";

export interface SavedSlip {
  id: string;
  code: string;
  legs: PricedLeg[];
  odds: number;
  stake: number;
  at: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  email: string;
  userCode: string;
  joined: string;
}

export interface Prefs {
  push: boolean;
  sound: boolean;
  compact: boolean;
  quietHours: boolean;
}

interface AppState {
  screen: ScreenId;
  selectedMatchId: string;
  matchTab: MatchTab;
  slip: SlipLeg[];
  stake: number;
  points: number;
  lifetime: number;
  ledger: LedgerEntry[];
  today: Partial<Record<PointAction, number>>;
  plan: PlanId;
  saved: string[];
  predictions: UserPrediction[];
  minted: Record<string, string>;
  savedSlips: SavedSlip[];
  user: UserProfile;
  prefs: Prefs;
  welcomeSeen: boolean;
  chatRoom: string;
  leagueFilter: LeagueId | "all";
}

const STORAGE_KEY = "scraypr.static-ui.v1";

const DEFAULT_USER: UserProfile = {
  name: "Ada Okonkwo",
  handle: "ada_sharp",
  email: "ada@scraypr.app",
  userCode: "SCR-8F3K-29QX",
  joined: "Aug 2025",
};

const INITIAL_STATE: AppState = {
  screen: "explore",
  selectedMatchId: SCRAYPR_MATCHES[0].id,
  matchTab: "analysis",
  slip: [
    { id: "mci-tot:HOME_WIN", matchId: "mci-tot", marketId: "HOME_WIN" },
    { id: "bay-bvb:OVER_2_5", matchId: "bay-bvb", marketId: "OVER_2_5" },
  ],
  stake: 1000,
  points: 2_640,
  lifetime: 3_180,
  ledger: INITIAL_LEDGER,
  today: INITIAL_TODAY,
  plan: "starter",
  saved: ["mun-ars", "rma-bar"],
  predictions: [
    {
      id: 1,
      matchId: "mun-ars",
      matchTitle: "Man United v Arsenal",
      leagueName: "Premier League",
      kickoff: "16:30 BST",
      pickedLabel: "Man United Win",
      predictedScore: "2 – 1",
      confidence: 85,
      status: "open",
      points: 150,
    },
    {
      id: 2,
      matchId: "che-liv",
      matchTitle: "Chelsea v Liverpool",
      leagueName: "Premier League",
      kickoff: "19:00 BST",
      pickedLabel: "Draw",
      predictedScore: "1 – 1",
      confidence: 79,
      status: "won",
      points: 150,
    },
  ],
  minted: {},
  savedSlips: [],
  user: DEFAULT_USER,
  prefs: { push: true, sound: true, compact: false, quietHours: false },
  welcomeSeen: true,
  chatRoom: "lounge",
  leagueFilter: "all",
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...INITIAL_STATE, ...parsed, screen: INITIAL_STATE.screen };
  } catch {
    return INITIAL_STATE;
  }
}

interface AppContextValue {
  state: AppState;
  toasts: Toast[];
  pricedLegs: PricedLeg[];
  slipOdds: number;
  slipHitChance: number;
  slipRisk: ReturnType<typeof riskBandFromProbability>;
  multiplier: number;
  navigate: (screen: ScreenId) => void;
  openMatch: (matchId: string, tab?: MatchTab) => void;
  toggleLeg: (matchId: string, market: MarketId) => void;
  hasLeg: (matchId: string, market: MarketId) => boolean;
  addCodeToSlip: (code: BuiltCode) => void;
  clearSlip: () => void;
  setStake: (value: number) => void;
  award: (action: PointAction, note?: string) => boolean;
  bonus: (amount: number, note: string) => void;
  toggleSave: (matchId: string) => void;
  makePrediction: (matchId: string, pickedLabel: string, score: string) => void;
  mint: (key: string) => string;
  saveSlip: () => void;
  setPlan: (plan: PlanId) => void;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  setChatRoom: (roomId: string) => void;
  setLeagueFilter: (league: LeagueId | "all") => void;
  showWelcome: () => void;
  toast: (title: string, detail?: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  resetDemo: () => void;
  codes: BuiltCode[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      const { screen: _screen, ...rest } = state;
      void _screen;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    } catch {
      // storage unavailable — the preview still works, it just forgets on reload
    }
  }, [state]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, detail?: string, tone: Toast["tone"] = "default") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => dismissToast(id), 3800);
    },
    [dismissToast]
  );

  const navigate = useCallback((screen: ScreenId) => {
    setState((s) => ({ ...s, screen }));
    const scroller = document.querySelector("[data-scroll-root]");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const openMatch = useCallback((matchId: string, tab: MatchTab = "analysis") => {
    setState((s) => ({ ...s, selectedMatchId: matchId, matchTab: tab, screen: "match" }));
    const scroller = document.querySelector("[data-scroll-root]");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const multiplier = LIMITS[state.plan].pointsMultiplier;

  const award = useCallback(
    (action: PointAction, note?: string): boolean => {
      const rule = POINT_RULES[action];
      const used = state.today[action] ?? 0;
      if (used >= rule.dailyCap) {
        toast(`${rule.label} — daily cap reached`, `Limit ${rule.dailyCap}/day`, "warn");
        return false;
      }
      setState((s) => {
        const mult = LIMITS[s.plan].pointsMultiplier;
        const amount = rule.points * mult;
        return {
          ...s,
          points: s.points + amount,
          lifetime: s.lifetime + amount,
          today: { ...s.today, [action]: (s.today[action] ?? 0) + 1 },
          ledger: [
            { id: uid("l"), action, note: note ?? rule.label, points: amount, at: "Just now" },
            ...s.ledger,
          ].slice(0, 40),
        };
      });
      toast(`+${rule.points * multiplier} pts`, note ?? rule.label, "points");
      return true;
    },
    [multiplier, state.today, toast]
  );

  const bonus = useCallback(
    (amount: number, note: string) => {
      setState((s) => ({
        ...s,
        points: s.points + amount,
        lifetime: s.lifetime + amount,
        ledger: [{ id: uid("l"), action: "bonus", note, points: amount, at: "Just now" }, ...s.ledger].slice(0, 40),
      }));
      toast(`+${amount} pts`, note, "points");
    },
    [toast]
  );

  const hasLeg = useCallback(
    (matchId: string, market: MarketId) => state.slip.some((l) => l.id === `${matchId}:${market}`),
    [state.slip]
  );

  const toggleLeg = useCallback(
    (matchId: string, market: MarketId) => {
      const id = `${matchId}:${market}`;
      setState((s) => {
        const exists = s.slip.some((l) => l.id === id);
        // One selection per match keeps the accumulator honest.
        const withoutMatch = s.slip.filter((l) => l.matchId !== matchId);
        return { ...s, slip: exists ? withoutMatch : [...withoutMatch, { id, matchId, marketId: market }] };
      });
      const match = matchById(matchId);
      const adding = !state.slip.some((l) => l.id === id);
      if (adding && match) toast("Added to slip", `${match.homeShort} v ${match.awayShort}`, "success");
    },
    [state.slip, toast]
  );

  const addCodeToSlip = useCallback(
    (code: BuiltCode) => {
      setState((s) => ({
        ...s,
        slip: code.legs.map((l) => ({ id: l.id, matchId: l.matchId, marketId: l.marketId })),
      }));
      toast(`${code.title} loaded into your slip`, `${code.legs.length} legs · ${code.combinedOdds.toFixed(2)} odds`, "success");
    },
    [toast]
  );

  const clearSlip = useCallback(() => setState((s) => ({ ...s, slip: [] })), []);

  const setStake = useCallback((value: number) => {
    setState((s) => ({ ...s, stake: Number.isFinite(value) ? Math.max(0, Math.min(5_000_000, value)) : 0 }));
  }, []);

  const toggleSave = useCallback(
    (matchId: string) => {
      const exists = state.saved.includes(matchId);
      setState((s) => ({
        ...s,
        saved: exists ? s.saved.filter((id) => id !== matchId) : [...s.saved, matchId],
      }));
      if (!exists) award("match_saved", "Match saved");
      else toast("Removed from saved");
    },
    [award, state.saved, toast]
  );

  const makePrediction = useCallback(
    (matchId: string, pickedLabel: string, score: string) => {
      const match = matchById(matchId);
      if (!match) return;
      setState((s) => ({
        ...s,
        predictions: [
          {
            id: Date.now(),
            matchId,
            matchTitle: `${match.homeShort} v ${match.awayShort}`,
            leagueName: match.leagueName,
            kickoff: match.kickoff,
            pickedLabel,
            predictedScore: score,
            confidence: match.confidencePercent,
            status: "open",
            points: 150,
          },
          ...s.predictions.filter((p) => p.matchId !== matchId),
        ],
      }));
      award("pick_made", `Pick locked — ${pickedLabel}`);
    },
    [award]
  );

  const pricedLegs = useMemo(
    () =>
      state.slip
        .map((l) => {
          const match = matchById(l.matchId);
          return match ? priceLeg(match, l.marketId) : null;
        })
        .filter((l): l is PricedLeg => l !== null),
    [state.slip]
  );

  const slipOdds = useMemo(() => combinedOdds(pricedLegs.map((l) => l.odds)), [pricedLegs]);
  const slipHitChance = useMemo(
    () => combinedProbability(pricedLegs.map((l) => l.probability)),
    [pricedLegs]
  );
  const slipRisk = useMemo(() => riskBandFromProbability(slipHitChance), [slipHitChance]);

  const slipKey = useMemo(() => [...state.slip.map((l) => l.id)].sort().join("|"), [state.slip]);

  const mint = useCallback(
    (key: string): string => {
      const existing = state.minted[key];
      if (existing) return existing;
      const code = demoBookingCode(key);
      setState((s) => ({ ...s, minted: { ...s.minted, [key]: code } }));
      return code;
    },
    [state.minted]
  );

  const saveSlip = useCallback(() => {
    if (pricedLegs.length === 0) return;
    const code = state.minted[slipKey] ?? demoBookingCode(slipKey);
    const entry: SavedSlip = {
      id: uid("slip"),
      code,
      legs: pricedLegs,
      odds: slipOdds,
      stake: state.stake,
      at: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    };
    setState((s) => ({ ...s, savedSlips: [entry, ...s.savedSlips].slice(0, 12), minted: { ...s.minted, [slipKey]: code } }));
    award("slip_shared", "Slip saved & shareable");
  }, [award, pricedLegs, slipKey, slipOdds, state.minted, state.stake]);

  const setPlan = useCallback(
    (plan: PlanId) => {
      setState((s) => ({ ...s, plan }));
      toast(plan === "starter" ? "Back on Starter" : `${plan[0].toUpperCase()}${plan.slice(1)} unlocked`, "Static preview — nothing was charged", "success");
    },
    [toast]
  );

  const setPref = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setState((s) => ({ ...s, prefs: { ...s.prefs, [key]: value } }));
  }, []);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setState((s) => ({ ...s, user: { ...s.user, ...patch } }));
  }, []);

  const setChatRoom = useCallback((roomId: string) => setState((s) => ({ ...s, chatRoom: roomId })), []);

  const setLeagueFilter = useCallback((league: LeagueId | "all") => setState((s) => ({ ...s, leagueFilter: league })), []);

  const showWelcome = useCallback(() => setState((s) => ({ ...s, screen: "welcome", welcomeSeen: true })), []);

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({ ...INITIAL_STATE, screen: "explore" });
    toast("Demo reset", "Balance, slip and plan are back to their defaults");
  }, [toast]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      toasts,
      pricedLegs,
      slipOdds,
      slipHitChance,
      slipRisk,
      multiplier,
      navigate,
      openMatch,
      toggleLeg,
      hasLeg,
      addCodeToSlip,
      clearSlip,
      setStake,
      award,
      bonus,
      toggleSave,
      makePrediction,
      mint,
      saveSlip,
      setPlan,
      setPref,
      updateUser,
      setChatRoom,
      setLeagueFilter,
      showWelcome,
      toast,
      dismissToast,
      resetDemo,
      codes: AI_CODES,
    }),
    [
      state,
      toasts,
      pricedLegs,
      slipOdds,
      slipHitChance,
      slipRisk,
      multiplier,
      navigate,
      openMatch,
      toggleLeg,
      hasLeg,
      addCodeToSlip,
      clearSlip,
      setStake,
      award,
      bonus,
      toggleSave,
      makePrediction,
      mint,
      saveSlip,
      setPlan,
      setPref,
      updateUser,
      setChatRoom,
      setLeagueFilter,
      showWelcome,
      toast,
      dismissToast,
      resetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
