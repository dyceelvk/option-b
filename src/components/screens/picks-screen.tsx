import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Brain,
  Check,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AiOrb, RadarIcon } from "../icons";
import { BOARD_META, BRIEFING, FORECASTS, SAFEST_LEGS } from "../../data/board";
import { STADIUM_BG, Crest, LeagueMark } from "../brand";
import { Button, Chip, Modal, ProbBar, SectionHeader, Segmented } from "../ui";
import { CodeTicket } from "../match";
import { useApp } from "../../store/app-store";
import { cn, naira, odds as fmtOdds } from "../../lib/format";
import type { CodeTier } from "../../types";

const TIER_OPTIONS: { value: CodeTier; label: string; icon: typeof ShieldCheck }[] = [
  { value: "sure", label: "Sure 2", icon: ShieldCheck },
  { value: "value", label: "Value 3", icon: TrendingUp },
  { value: "moonshot", label: "Moonshot 5", icon: Zap },
];

export function AiPicksScreen() {
  const { state, codes, navigate, openMatch, hasLeg, toggleLeg, toast } = useApp();
  const [tier, setTier] = useState<CodeTier>("sure");
  const [scanning, setScanning] = useState(false);
  const [howOpen, setHowOpen] = useState(false);

  const code = codes.find((c) => c.tier === tier) ?? codes[0];
  const locked = state.plan === "starter" && tier !== "sure";

  const rescan = () => {
    if (scanning) return;
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      toast("Board rescanned", `${BOARD_META.fixturesAnalysed} fixtures · ${BOARD_META.marketsRead} markets · 3 codes`, "success");
    }, 1400);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-white/8 bg-ink-900">
        <img
          src={STADIUM_BG}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/88 to-ink-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/18 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

        {scanning && (
          <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden">
            <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent animate-scan" />
          </div>
        )}

        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="cyan">
                <RadarIcon className="h-3.5 w-3.5" />
                Board live
              </Chip>
              <Chip tone="neutral">Scanned {BOARD_META.generatedAt}</Chip>
              <Chip tone="neutral">{BOARD_META.provider}</Chip>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl">
              {BRIEFING.headline}
            </h2>
            <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-slate-300 sm:text-[14.5px]">
              Scraypr reads every priced market, removes the bookmaker&apos;s margin, and builds codes only from legs the
              model and the price agree on. One tap mints the booking code.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="lg" onClick={rescan} disabled={scanning}>
                <RefreshCw className={cn("h-4 w-4", scanning && "animate-spin")} />
                {scanning ? "Scanning the board…" : "Rescan board"}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setHowOpen(true)}>
                <Brain className="h-4 w-4 text-cyan-300" />
                How the engine works
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
            {[
              { label: "Fixtures analysed", value: BOARD_META.fixturesAnalysed, hint: "priced today" },
              { label: "Markets read", value: BOARD_META.marketsRead, hint: "1X2 · totals · BTTS" },
              { label: "Codes built", value: 3, hint: "Sure · Value · Moonshot" },
              { label: "Scan time", value: `${BOARD_META.scanSeconds}s`, hint: "de-vig + rank" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-ink-950/60 p-3.5 ring-1 ring-white/10 backdrop-blur-md">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{s.label}</div>
                <div className="num mt-1 font-display text-2xl font-bold text-white">{s.value}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{s.hint}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Codes + briefing ──────────────────────────────────── */}
      <section className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              value={tier}
              onChange={setTier}
              options={TIER_OPTIONS.map((t) => {
                const Icon = t.icon;
                const isLocked = state.plan === "starter" && t.value !== "sure";
                return {
                  value: t.value,
                  label: (
                    <>
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                      {isLocked && <Lock className="h-3 w-3 text-slate-500" />}
                    </>
                  ),
                };
              })}
            />
            <span className="text-[12px] text-slate-400">
              {state.plan === "starter" ? "Starter includes the Sure tier" : `${state.plan === "premium" ? "Premium" : "Elite"} — all tiers unlocked`}
            </span>
          </div>

          {locked && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-soft px-4 py-3 ring-1 ring-cyan-300/25">
              <div className="flex items-center gap-2.5 text-[13px] text-cyan-100">
                <Lock className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  <strong className="font-semibold text-white">{code.title}</strong> is a Premium code. You can read it here; minting needs a plan.
                </span>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate("premium")}>
                See plans
              </Button>
            </div>
          )}

          <CodeTicket code={code} locked={locked} onLocked={() => navigate("premium")} />
        </div>

        <div className="space-y-4 xl:col-span-5">
          {/* Briefing */}
          <div className="rounded-3xl panel p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                <AiOrb className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-[15px] font-bold text-white">AI briefing</h3>
                <p className="text-[11.5px] text-slate-400">Written from the same board the codes came from</p>
              </div>
            </div>
            <p className="mt-3.5 text-[13.5px] leading-relaxed text-slate-300">{BRIEFING.analysis}</p>
            <div className="mt-4 space-y-2">
              {BRIEFING.warnings.map((w) => (
                <div key={w} className="flex items-start gap-2 rounded-xl bg-amber-400/8 px-3 py-2.5 text-[12px] leading-relaxed text-amber-100/90 ring-1 ring-amber-300/20">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Safest legs */}
          <div className="rounded-3xl panel p-5">
            <SectionHeader
              title="Safest single legs"
              subtitle="Ranked by de-vigged probability across the feed"
              action={<Chip tone="emerald">Top {SAFEST_LEGS.length}</Chip>}
            />
            <div className="mt-4 space-y-2">
              {SAFEST_LEGS.slice(0, 6).map((leg) => {
                const added = hasLeg(leg.matchId, leg.marketId);
                const p = Math.round(leg.probability * 100);
                return (
                  <div
                    key={leg.id}
                    className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/6 transition-colors hover:ring-white/12"
                  >
                    <button
                      type="button"
                      onClick={() => openMatch(leg.matchId)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="truncate text-[13px] font-semibold text-white">{leg.matchLabel}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-slate-400">
                        <span className="text-cyan-200">{leg.marketLabel}</span>
                        <span>·</span>
                        <span className="num font-mono">{fmtOdds(leg.odds)}</span>
                      </div>
                    </button>
                    <div className="hidden w-20 shrink-0 sm:block">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                        <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500" style={{ width: `${p}%` }} />
                      </div>
                      <div className="num mt-1 text-right text-[10.5px] text-slate-400">{p}%</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleLeg(leg.matchId, leg.marketId)}
                      aria-label={added ? "Remove from slip" : "Add to slip"}
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 transition-all cursor-pointer",
                        added
                          ? "bg-brand-soft text-cyan-200 ring-cyan-300/50"
                          : "bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-white/[0.08] hover:text-white"
                      )}
                    >
                      {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Forecasts ─────────────────────────────────────────── */}
      <section className="space-y-4">
        <SectionHeader
          title="What the engine sees"
          subtitle="Every fixture on the board, with the model's scoreline and how much the markets agree"
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate("fixtures")}>
              All fixtures
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          }
        />
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {FORECASTS.map((f, i) => {
            const m = f.match;
            return (
              <motion.button
                key={m.id}
                type="button"
                onClick={() => openMatch(m.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="group flex flex-col rounded-3xl panel p-5 text-left transition-colors hover:border-cyan-300/30 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[11.5px] text-slate-400">
                    <LeagueMark leagueId={m.leagueId} size={16} />
                    <span className="truncate">{m.leagueName}</span>
                  </span>
                  <Chip tone={f.agreement >= 90 ? "emerald" : f.agreement >= 80 ? "cyan" : "amber"}>{f.agreement}% agree</Chip>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Crest code={m.homeCode} name={m.homeShort} size={40} />
                    <span className="truncate font-display text-[14.5px] font-bold text-white">{m.homeShort}</span>
                  </div>
                  <div className="shrink-0 text-center">
                    <div className="num font-display text-2xl font-bold tracking-tight text-white">{f.scoreline}</div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                      {f.expectedGoals.toFixed(2)} xG
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
                    <span className="truncate font-display text-[14.5px] font-bold text-white">{m.awayShort}</span>
                    <Crest code={m.awayCode} name={m.awayShort} size={40} />
                  </div>
                </div>

                <div className="mt-4">
                  <ProbBar home={m.homeWinProb} draw={m.drawProb} away={m.awayWinProb} homeLabel={m.homeShort} awayLabel={m.awayShort} />
                </div>

                <p className="mt-4 line-clamp-2 text-[12.5px] leading-relaxed text-slate-400">{f.verdict}</p>

                <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-3">
                  <span className="truncate text-[12px] font-medium text-cyan-200">{m.recommendedPick}</span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-400 transition-colors group-hover:text-cyan-300">
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────── */}
      <Modal
        open={howOpen}
        onClose={() => setHowOpen(false)}
        title="How the engine works"
        subtitle="No invented probabilities. Every number comes from a price the book is actually offering."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3">
          {[
            {
              n: "01",
              title: "De-vig",
              body: "Bookmaker prices embed a margin. We remove it per market with proportional normalisation over the complete outcome set, recovering the book's true implied probability.",
            },
            {
              n: "02",
              title: "Blend",
              body: "Where several markets describe the same event — 1X2, double chance, draw-no-bet, handicap, totals — we cross-check them. Agreement raises confidence; disagreement widens uncertainty.",
            },
            {
              n: "03",
              title: "Score and build",
              body: "A leg is strong when its de-vigged probability is high and the book's margin on that market is thin. The safest legs are assembled into codes with an honest hit-chance estimate.",
            },
          ].map((step) => (
            <div key={step.n} className="flex gap-3.5 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/6">
              <span className="num shrink-0 font-mono text-[12px] font-bold text-cyan-300">{step.n}</span>
              <div>
                <h4 className="font-display text-[14.5px] font-bold text-white">{step.title}</h4>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{step.body}</p>
              </div>
            </div>
          ))}
          <div className="rounded-2xl bg-amber-400/8 p-4 text-[12.5px] leading-relaxed text-amber-100/90 ring-1 ring-amber-300/20">
            <strong className="font-semibold text-amber-200">What we never do:</strong> claim certainty. Football has no such
            thing, and a code that cannot lose does not exist. Stake accordingly — {naira(1000)} is a stake, not a deposit.
          </div>
        </div>
      </Modal>
    </div>
  );
}
