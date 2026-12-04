import { useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Calendar,
  Compass,
  Crown,
  Gift,
  Layers,
  MessageSquare,
  Search,
  Ticket,
  User,
  X,
} from "lucide-react";
import { AiOrb, PointsIcon, RobotIcon } from "../icons";
import { Logo, Wordmark } from "../brand";
import { Button, Chip } from "../ui";
import { useApp } from "../../store/app-store";
import { rankFor } from "../../data/rewards";
import { LIMITS } from "../../data/plans";
import { cn, points as fmtPoints } from "../../lib/format";
import type { ScreenId } from "../../types";

export const SCREEN_META: Record<ScreenId, { title: string; subtitle: string }> = {
  welcome: { title: "Welcome", subtitle: "Predict • Win • Enjoy" },
  picks: { title: "AI Picks", subtitle: "What the engine built from today's board" },
  explore: { title: "Explore", subtitle: "Leagues, clubs and the fixtures worth a look" },
  fixtures: { title: "Fixtures", subtitle: "Every priced match, with the model's read" },
  match: { title: "Match analysis", subtitle: "Probabilities, stats, prices and the AI brief" },
  slip: { title: "Booking slip", subtitle: "Build it, price it, mint the code" },
  chat: { title: "Chat", subtitle: "Ask the analyst or join the matchday rooms" },
  rewards: { title: "Rewards", subtitle: "Points, coins and payouts" },
  premium: { title: "Premium", subtitle: "Plans, limits and the rails that settle them" },
  account: { title: "Account", subtitle: "Profile, preferences and the app install" },
  uikit: { title: "UI kit", subtitle: "The design system behind this redesign" },
};

interface NavItem {
  id: ScreenId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
  group: "main" | "social" | "account";
}

const NAV: NavItem[] = [
  { id: "explore", label: "Explore", icon: Compass, group: "main" },
  { id: "picks", label: "AI Picks", icon: AiOrb, group: "main" },
  { id: "fixtures", label: "Fixtures", icon: Calendar, group: "main" },
  { id: "slip", label: "Booking slip", icon: Ticket, group: "main" },
  { id: "chat", label: "Chat", icon: MessageSquare, group: "social" },
  { id: "rewards", label: "Rewards", icon: Gift, group: "account" },
  { id: "premium", label: "Premium", icon: Crown, group: "account" },
  { id: "account", label: "Account", icon: User, group: "account" },
  { id: "uikit", label: "UI kit", icon: Layers, group: "account" },
];

const GROUPS: { key: NavItem["group"]; label: string }[] = [
  { key: "main", label: "Play" },
  { key: "social", label: "Talk" },
  { key: "account", label: "You" },
];

function isActive(screen: ScreenId, id: ScreenId): boolean {
  if (screen === id) return true;
  if (screen === "match" && id === "fixtures") return true;
  if (screen === "welcome" && id === "picks") return false;
  return false;
}

/* ───────────────────────────── Sidebar ───────────────────────────── */

export function Sidebar() {
  const { state, navigate, pricedLegs, resetDemo } = useApp();
  const rank = rankFor(state.points);
  const planName = state.plan === "starter" ? "Starter" : state.plan === "premium" ? "Premium" : "Elite";

  return (
    <aside className="hidden lg:flex lg:w-[268px] lg:shrink-0 lg:flex-col lg:border-r lg:border-white/6 lg:bg-ink-950/60">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <button
          type="button"
          onClick={() => navigate("explore")}
          className="flex items-center gap-2.5 cursor-pointer focus-visible:outline-none"
        >
          <Logo size={30} />
          <Wordmark />
        </button>
        <Chip tone="cyan" className="ml-auto">
          Static UI
        </Chip>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {GROUPS.map((group) => (
          <div key={group.key}>
            <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {NAV.filter((n) => n.group === group.key).map((item) => {
                const Icon = item.icon;
                const active = isActive(state.screen, item.id);
                const badge = item.id === "slip" ? pricedLegs.length : undefined;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={cn(
                      "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer",
                      active ? "text-white" : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-100"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400/14 via-blue-500/12 to-violet-500/10 ring-1 ring-cyan-300/20"
                      />
                    )}
                    <Icon
                      className={cn(
                        "relative z-10 h-[17px] w-[17px] transition-colors",
                        active ? "text-cyan-300" : "text-slate-500 group-hover:text-slate-300"
                      )}
                    />
                    <span className="relative z-10 flex-1 text-left">{item.label}</span>
                    {badge ? (
                      <span className="num relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                        {badge}
                      </span>
                    ) : null}
                    {item.id === "premium" && state.plan !== "starter" && (
                      <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3 p-3">
        {/* Wallet */}
        <button
          type="button"
          onClick={() => navigate("rewards")}
          className="w-full rounded-2xl panel p-3.5 text-left transition-colors hover:border-amber-300/30 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Points</span>
            <Chip tone="gold">{rank.rankLabel}</Chip>
          </div>
          <div className="num mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold text-white">{state.points.toLocaleString()}</span>
            <span className="text-[12px] font-semibold text-amber-300">pts</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-500"
              style={{ width: `${Math.round(rank.progress * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 text-[11.5px] text-slate-400">
            {rank.nextRank ? `${rank.nextRank.remaining.toLocaleString()} to ${rank.nextRank.label}` : "Top rank reached"}
          </div>
        </button>

        {/* Plan */}
        <div className="rounded-2xl bg-brand-soft p-3.5 ring-1 ring-cyan-300/20">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-cyan-100">{planName} plan</span>
            <span className="num text-[11px] font-semibold text-cyan-200/80">
              {LIMITS[state.plan].pointsMultiplier}× pts
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300/90">
            {state.plan === "starter"
              ? "Unlock Value and Moonshot codes, the Value Engine and 2× points."
              : state.plan === "premium"
                ? "Every code tier, lineups and 2× points are live."
                : "Custom builder, early access and the analyst desk are live."}
          </p>
          <Button
            variant={state.plan === "starter" ? "primary" : "secondary"}
            size="sm"
            className="mt-2.5 w-full"
            onClick={() => navigate("premium")}
          >
            <Crown className="h-3.5 w-3.5" />
            {state.plan === "starter" ? "Upgrade" : "Manage plan"}
          </Button>
        </div>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("scraypr:help"))}
          className="flex w-full items-center gap-2.5 rounded-2xl bg-white/[0.03] px-3 py-2.5 text-left ring-1 ring-white/8 transition-colors hover:ring-cyan-300/30 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
            <RobotIcon size={18} />
          </span>
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold text-white">Need help?</span>
            <span className="block truncate text-[11px] text-slate-400">Ask the help robot</span>
          </span>
        </button>

        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>Mock data · no network</span>
          <button type="button" onClick={resetDemo} className="hover:text-slate-300 cursor-pointer">
            Reset
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ───────────────────────────── Top bar ───────────────────────────── */

const ALERTS = [
  { id: "a1", title: "Lineup alert", body: "Arsenal name a patched back four at Old Trafford.", time: "12m" },
  { id: "a2", title: "Sure 2 refreshed", body: "Two legs, 1.96 total odds, 53% estimated hit chance.", time: "28m" },
  { id: "a3", title: "Pick settled", body: "Chelsea v Liverpool — Draw landed. +150 pts.", time: "1d" },
];

export function TopBar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { state, navigate, pricedLegs } = useApp();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const meta = SCREEN_META[state.screen];

  useEffect(() => {
    if (!alertsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setAlertsOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [alertsOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-white/6 bg-ink-950/80 px-4 backdrop-blur-xl sm:px-6">
      <button
        type="button"
        onClick={() => navigate("explore")}
        className="flex items-center gap-2 lg:hidden cursor-pointer"
        aria-label="Scraypr home"
      >
        <Logo size={28} />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[16px] font-bold tracking-tight text-white sm:text-[18px]">
          {meta.title}
        </h1>
        <p className="hidden truncate text-[12px] text-slate-400 sm:block">{meta.subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onOpenPalette}
        className="hidden h-9 w-64 items-center gap-2 rounded-xl bg-ink-800/80 px-3 text-[13px] text-slate-400 ring-1 ring-white/8 transition-colors hover:ring-white/16 md:flex cursor-pointer"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Search matches, clubs…</span>
        <kbd className="rounded-md bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-white/8">⌘K</kbd>
      </button>
      <button
        type="button"
        onClick={onOpenPalette}
        aria-label="Search"
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-800/80 text-slate-300 ring-1 ring-white/8 md:hidden cursor-pointer"
      >
        <Search className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => navigate("rewards")}
        className="flex h-9 items-center gap-1.5 rounded-full bg-amber-400/10 px-3 text-[12.5px] font-bold text-amber-200 ring-1 ring-amber-300/30 transition-colors hover:bg-amber-400/16 cursor-pointer"
        aria-label={`${state.points} points`}
      >
        <PointsIcon className="h-3.5 w-3.5 text-amber-300" />
        <span className="num">{fmtPoints(state.points)}</span>
      </button>

      <button
        type="button"
        onClick={() => navigate("premium")}
        className={cn(
          "hidden h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold ring-1 transition-colors sm:flex cursor-pointer",
          state.plan === "starter"
            ? "bg-ink-800/80 text-slate-200 ring-white/10 hover:text-white"
            : "bg-emerald-400/10 text-emerald-200 ring-emerald-400/35"
        )}
      >
        <Crown className="h-3.5 w-3.5" />
        {state.plan === "starter" ? "Upgrade" : state.plan === "premium" ? "Premium" : "Elite"}
      </button>

      <div className="relative" ref={popRef}>
        <button
          type="button"
          onClick={() => setAlertsOpen((v) => !v)}
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-ink-800/80 text-slate-300 ring-1 ring-white/8 transition-colors hover:text-white cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
        </button>
        <AnimatePresence>
          {alertsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl panel-raised"
            >
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <span className="text-[12.5px] font-bold text-white">Alerts</span>
                <button
                  type="button"
                  onClick={() => setAlertsOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close alerts"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="divide-y divide-white/6">
                {ALERTS.map((a) => (
                  <div key={a.id} className="px-4 py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-semibold text-cyan-200">{a.title}</span>
                      <span className="text-[11px] text-slate-500">{a.time}</span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-300">{a.body}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAlertsOpen(false);
                  navigate("picks");
                }}
                className="w-full border-t border-white/8 px-4 py-2.5 text-center text-[12px] font-semibold text-cyan-300 hover:bg-white/4 cursor-pointer"
              >
                Open today's board
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => navigate("account")}
        aria-label="Account"
        className="flex h-9 items-center gap-2 rounded-full bg-ink-800/80 pr-1 pl-1 ring-1 ring-white/8 transition-colors hover:ring-white/16 cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 font-display text-[12px] font-bold text-ink-950">
          {state.user.name.charAt(0)}
        </span>
        <span className="hidden max-w-[96px] truncate pr-2 text-[12.5px] font-semibold text-slate-200 xl:block">
          {state.user.handle}
        </span>
      </button>

      {pricedLegs.length > 0 && state.screen !== "slip" && (
        <button
          type="button"
          onClick={() => navigate("slip")}
          className="hidden h-9 items-center gap-1.5 rounded-full bg-brand px-3 text-[12.5px] font-bold text-white shadow-[0_8px_24px_-8px_rgba(59,130,246,0.8)] lg:flex cursor-pointer"
        >
          <Ticket className="h-3.5 w-3.5" />
          <span className="num">{pricedLegs.length}</span>
        </button>
      )}
    </header>
  );
}

/* ───────────────────────────── Bottom nav ───────────────────────────── */

export function BottomNav() {
  const { state, navigate, pricedLegs } = useApp();
  const items: { id: ScreenId; label: string; icon: ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "explore", label: "Explore", icon: Compass },
    { id: "fixtures", label: "Fixtures", icon: Calendar },
    { id: "slip", label: "Slip", icon: Ticket, badge: pricedLegs.length },
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "account", label: "Account", icon: User },
  ];
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/8 bg-ink-950/90 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(state.screen, item.id) || (state.screen === "rewards" && item.id === "account") || (state.screen === "premium" && item.id === "account");
          const centre = item.id === "slip";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 py-1 cursor-pointer"
            >
              <span
                className={cn(
                  "relative flex h-9 w-12 items-center justify-center rounded-2xl transition-all",
                  centre
                    ? "bg-brand text-white shadow-[0_10px_24px_-8px_rgba(59,130,246,0.9)]"
                    : active
                      ? "bg-white/8 text-cyan-300"
                      : "text-slate-500"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.badge ? (
                  <span className="num absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className={cn("text-[10.5px] font-semibold", active || centre ? "text-cyan-200" : "text-slate-500")}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ───────────────────────────── Toasts ───────────────────────────── */

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-5 sm:items-end">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl px-4 py-3 shadow-2xl ring-1 backdrop-blur-xl",
              t.tone === "points" && "bg-amber-400/12 ring-amber-300/35",
              t.tone === "success" && "bg-emerald-400/10 ring-emerald-400/30",
              t.tone === "warn" && "bg-rose-500/12 ring-rose-400/30",
              (!t.tone || t.tone === "default") && "bg-ink-700/90 ring-white/12"
            )}
          >
            <div className="min-w-0 flex-1">
              <div
                className={cn(
                  "text-[13px] font-bold",
                  t.tone === "points" ? "text-amber-200" : t.tone === "success" ? "text-emerald-200" : t.tone === "warn" ? "text-rose-200" : "text-white"
                )}
              >
                {t.title}
              </div>
              {t.detail && <div className="mt-0.5 truncate text-[12px] text-slate-300">{t.detail}</div>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
