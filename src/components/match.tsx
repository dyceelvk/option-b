import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Check, Lock, Share2, Ticket } from "lucide-react";
import { AiOrb } from "./icons";
import type { MatchData } from "../data/scraypr-data";
import type { BuiltCode } from "../data/board";
import type { LiveMatch } from "../data/board";
import { Crest, LeagueMark } from "./brand";
import { Button, Chip, ConfidenceRing, CopyButton, ProbBar } from "./ui";
import { useApp } from "../store/app-store";
import { MARKET_BY_ID, matchById, riskBandClasses } from "../lib/slip";
import { cn, naira, odds as fmtOdds } from "../lib/format";
import type { MarketId } from "../types";

/* ───────────────────────────── Odds chip ───────────────────────────── */

export function OddsChip({
  match,
  market,
  layout = "stack",
  shortLabels = false,
  className,
}: {
  match: MatchData;
  market: MarketId;
  layout?: "stack" | "inline";
  shortLabels?: boolean;
  className?: string;
}) {
  const { hasLeg, toggleLeg } = useApp();
  const selected = hasLeg(match.id, market);
  const def = MARKET_BY_ID[market];
  const price =
    market === "HOME_WIN"
      ? match.odds.homeDecimal
      : market === "DRAW"
        ? match.odds.drawDecimal
        : market === "AWAY_WIN"
          ? match.odds.awayDecimal
          : market === "OVER_2_5"
            ? match.odds.over25Decimal
            : market === "BTTS_YES"
              ? match.odds.bttsYesDecimal
              : null;

  const label = shortLabels
    ? def.short
    : market === "HOME_WIN"
      ? match.homeShort
      : market === "AWAY_WIN"
        ? match.awayShort
        : def.short;

  if (layout === "inline") {
    return (
      <button
        type="button"
        onClick={() => toggleLeg(match.id, market)}
        aria-pressed={selected}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition-all cursor-pointer",
          selected
            ? "bg-brand-soft text-white ring-1 ring-cyan-300/60"
            : "bg-white/[0.04] text-slate-300 ring-1 ring-white/8 hover:bg-white/[0.07] hover:text-white",
          className
        )}
      >
        <span className="truncate">{label}</span>
        <span className="num font-mono text-[12px] text-cyan-200">{price ?? "—"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleLeg(match.id, market)}
      aria-pressed={selected}
      className={cn(
        "group relative flex flex-col items-center justify-center rounded-xl px-2 py-2 transition-all cursor-pointer",
        selected
          ? "bg-brand-soft ring-1 ring-cyan-300/60 shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]"
          : "bg-white/[0.035] ring-1 ring-white/8 hover:bg-white/[0.07] hover:ring-white/16",
        className
      )}
    >
      <span className={cn("max-w-full truncate text-[10.5px] font-semibold", selected ? "text-cyan-100" : "text-slate-400")}>
        {label}
      </span>
      <span className={cn("num mt-0.5 font-mono text-[13px] font-bold", selected ? "text-white" : "text-slate-100")}>
        {price ?? "—"}
      </span>
      {selected && (
        <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-ink-950">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      )}
    </button>
  );
}

/* ───────────────────────────── Teams block ───────────────────────────── */

export function Teams({ match, size = 40 }: { match: MatchData; size?: number }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex shrink-0 items-center -space-x-2">
        <Crest code={match.homeCode} name={match.homeShort} size={size} />
        <Crest code={match.awayCode} name={match.awayShort} size={size} className="ring-2 ring-ink-950 rounded-full bg-ink-950" />
      </div>
      <div className="min-w-0">
        <div className="truncate font-display text-[14.5px] font-bold text-white">
          {match.homeShort} <span className="font-normal text-slate-500">v</span> {match.awayShort}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-400">
          <LeagueMark leagueId={match.leagueId} size={14} />
          <span className="truncate">
            {match.leagueName} · {match.kickoff}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Fixture card ───────────────────────────── */

export function FixtureCard({ match, showOdds = true }: { match: MatchData; showOdds?: boolean }) {
  const { openMatch, state, toggleSave } = useApp();
  const saved = state.saved.includes(match.id);
  const confTone = match.confidencePercent >= 88 ? "emerald" : match.confidencePercent >= 82 ? "cyan" : "amber";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group rounded-2xl panel p-4 transition-colors hover:border-cyan-300/25"
    >
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={() => openMatch(match.id)} className="min-w-0 flex-1 text-left cursor-pointer">
          <Teams match={match} size={38} />
        </button>
        <button
          type="button"
          onClick={() => toggleSave(match.id)}
          aria-label={saved ? "Remove from saved" : "Save match"}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors cursor-pointer",
            saved ? "bg-amber-400/12 text-amber-300 ring-amber-300/30" : "bg-white/[0.03] text-slate-500 ring-white/8 hover:text-slate-200"
          )}
        >
          <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Chip tone={match.confidencePercent >= 88 ? "emerald" : "cyan"}>{match.bestAngleTag}</Chip>
        <span className="truncate text-[11.5px] text-slate-500">{match.venue}</span>
      </div>

      <div className="mt-3.5">
        <ProbBar home={match.homeWinProb} draw={match.drawProb} away={match.awayWinProb} homeLabel={match.homeShort} awayLabel={match.awayShort} />
      </div>

      <div className="mt-3 flex items-center gap-2 text-[12px] text-slate-400">
        <AiOrb className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
        <span className="truncate">{match.recommendedPick}</span>
      </div>

      {showOdds && (
        <div className="mt-3.5 grid grid-cols-5 gap-1.5">
          <OddsChip match={match} market="HOME_WIN" shortLabels />
          <OddsChip match={match} market="DRAW" shortLabels />
          <OddsChip match={match} market="AWAY_WIN" shortLabels />
          <OddsChip match={match} market="OVER_2_5" shortLabels />
          <OddsChip match={match} market="BTTS_YES" shortLabels />
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-white/6 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <ConfidenceRing value={match.confidencePercent} size={34} tone={confTone} />
          <span className="truncate text-[12px] text-slate-400">
            <strong className="num font-semibold text-white">{match.confidencePercent}%</strong> model confidence
          </span>
        </div>
        <button
          type="button"
          onClick={() => openMatch(match.id)}
          className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-cyan-300 transition-colors hover:text-cyan-200 cursor-pointer"
        >
          Full analysis
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );
}

/* ───────────────────────────── Booking code box ───────────────────────────── */

export function BookingCodeBox({ code, label = "Booking code" }: { code: string; label?: string }) {
  const { toast } = useApp();
  return (
    <div className="rounded-2xl bg-ink-950/70 p-3.5 ring-1 ring-cyan-300/25">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
        <Chip tone="amber">Demo</Chip>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="num font-mono text-2xl font-bold tracking-[0.18em] text-white">{code}</span>
        <div className="flex items-center gap-1.5">
          <CopyButton value={code} />
          <button
            type="button"
            onClick={() => toast("Share sheet", "Static preview — sharing is disabled", "default")}
            aria-label="Share code"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 ring-1 ring-white/10 transition-colors hover:bg-white/6 hover:text-white cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
        Static preview — this is a generated placeholder, not a live SportyBet code.
      </p>
    </div>
  );
}

/* ───────────────────────────── Code ticket ───────────────────────────── */

const TIER_META = {
  sure: { label: "Sure", tone: "emerald" as const, ring: "emerald" as const, accent: "text-emerald-300", bar: "from-emerald-400 to-teal-500" },
  value: { label: "Value", tone: "cyan" as const, ring: "cyan" as const, accent: "text-cyan-300", bar: "from-cyan-400 to-blue-500" },
  moonshot: { label: "Moonshot", tone: "violet" as const, ring: "violet" as const, accent: "text-violet-300", bar: "from-fuchsia-400 to-violet-600" },
};

export function CodeTicket({
  code,
  locked = false,
  onLocked,
  compact = false,
}: {
  code: BuiltCode;
  locked?: boolean;
  onLocked?: () => void;
  compact?: boolean;
}) {
  const { mint, state, addCodeToSlip, navigate } = useApp();
  const [busy, setBusy] = useState(false);
  const meta = TIER_META[code.tier];
  const risk = riskBandClasses(code.risk);
  const minted = state.minted[code.id];

  const handleMint = () => {
    if (locked) {
      onLocked?.();
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      mint(code.id);
      setBusy(false);
    }, 650);
  };

  return (
    <div className="overflow-hidden rounded-3xl panel-raised">
      {/* header */}
      <div className="flex items-start justify-between gap-3 p-5 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone={meta.tone}>{meta.label}</Chip>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset", risk.bg, risk.text, risk.border)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", risk.dot)} />
              {code.risk} risk
            </span>
          </div>
          <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white">{code.title}</h3>
          <p className="mt-0.5 text-[12.5px] text-slate-400">{code.subtitle}</p>
        </div>
        <ConfidenceRing value={code.hitChance} size={compact ? 56 : 68} label="hit est." tone={meta.ring} />
      </div>

      {/* legs */}
      <div className="divide-y divide-white/6 border-y border-white/6 bg-ink-950/35">
        {code.legs.map((leg, i) => {
          const fixture = matchById(leg.matchId);
          const home = fixture?.homeShort ?? leg.matchLabel.split(" v ")[0];
          const away = fixture?.awayShort ?? leg.matchLabel.split(" v ")[1] ?? "";
          return (
            <div key={leg.id} className="flex items-center gap-3 px-5 py-3">
              <span className="num w-4 shrink-0 font-mono text-[11px] text-slate-500">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Crest code={fixture?.homeCode ?? home} name={home} size={18} />
                  <Crest code={fixture?.awayCode ?? away} name={away} size={18} />
                  <span className="truncate text-[13px] font-semibold text-white">{leg.matchLabel}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-slate-400">
                  <span className="truncate text-cyan-200">{leg.marketLabel}</span>
                  <span>·</span>
                  <span className="truncate">{leg.leagueName}</span>
                </div>
              </div>
              <div className="hidden w-24 shrink-0 sm:block">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div className={cn("h-full rounded-full bg-gradient-to-r", meta.bar)} style={{ width: `${Math.round(leg.probability * 100)}%` }} />
                </div>
                <div className="num mt-1 text-right text-[10.5px] text-slate-400">{Math.round(leg.probability * 100)}% model</div>
              </div>
              <span className="num w-12 shrink-0 text-right font-mono text-[13.5px] font-bold text-white">{fmtOdds(leg.odds)}</span>
            </div>
          );
        })}
      </div>

      {/* tear + totals */}
      <div className="ticket-tear px-5 py-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">Total odds</div>
            <div className="num mt-0.5 font-display text-2xl font-bold text-white">{code.combinedOdds.toFixed(2)}×</div>
          </div>
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">₦1,000 returns</div>
            <div className="num mt-0.5 font-display text-2xl font-bold text-cyan-200">{naira(code.returnPer1000)}</div>
          </div>
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">Floor conf.</div>
            <div className="num mt-0.5 font-display text-2xl font-bold text-white">{code.floorConfidence}%</div>
          </div>
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-slate-400">{code.note}</p>

        {minted ? (
          <div className="mt-4">
            <BookingCodeBox code={minted} label={`${meta.label} code`} />
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button variant="primary" size="lg" className="flex-1" onClick={handleMint} disabled={busy}>
            {locked ? <Lock className="h-4 w-4" /> : <Ticket className="h-4 w-4" />}
            {busy ? "Minting…" : minted ? "Mint again" : locked ? "Unlock with Premium" : "Mint booking code"}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              addCodeToSlip(code);
              navigate("slip");
            }}
          >
            Load into slip
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Live rail ───────────────────────────── */

export function LiveRail({ matches }: { matches: LiveMatch[] }) {
  return (
    <div className="space-y-2">
      {matches.map((m) => (
        <div key={m.id} className="rounded-xl bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/6">
          <div className="flex items-center justify-between text-[10.5px] text-slate-400">
            <span className="truncate">{m.league}</span>
            <span className="num inline-flex items-center gap-1 font-semibold text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse-dot" />
              {m.minute}&apos;
            </span>
          </div>
          <div className="mt-1.5 space-y-1">
            {[
              { name: m.home, goals: m.homeGoals, xg: m.xg[0] },
              { name: m.away, goals: m.awayGoals, xg: m.xg[1] },
            ].map((side) => (
              <div key={side.name} className="flex items-center justify-between text-[13px]">
                <span className="truncate font-medium text-slate-100">{side.name}</span>
                <span className="num flex items-center gap-2">
                  <span className="text-[10.5px] text-slate-500">{side.xg.toFixed(2)} xG</span>
                  <span className="w-4 text-right font-display font-bold text-white">{side.goals}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
