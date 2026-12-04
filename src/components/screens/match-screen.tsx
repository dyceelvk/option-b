import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Share2,
  Target,
  TrendingUp,
} from "lucide-react";
import { AiOrb } from "../icons";
import { SCRAYPR_MATCHES, type MatchData } from "../../data/scraypr-data";
import { fixtures } from "../../lib/fixtures";
import { STADIUM_BG, Crest, LeagueMark } from "../brand";
import { Button, Chip, ConfidenceRing, FormPills, ProbBar, SectionHeader, Segmented } from "../ui";
import { OddsChip, Teams } from "../match";
import { useApp, type MatchTab } from "../../store/app-store";
import { MARKET_BY_ID, SELECTION_MARKETS, edgePercent, fairOdds, marketOdds, modelPercent } from "../../lib/slip";
import { cn, countdown, odds as fmtOdds } from "../../lib/format";
import type { MarketId } from "../../types";

function CompareRow({
  label,
  home,
  away,
  format = (v: number) => String(v),
}: {
  label: string;
  home: number;
  away: number;
  format?: (v: number) => string;
}) {
  const total = home + away || 1;
  const homePct = (home / total) * 100;
  const stronger = home === away ? "even" : home > away ? "home" : "away";
  return (
    <div>
      <div className="flex items-center justify-between text-[12.5px]">
        <span className={cn("num font-semibold", stronger === "home" ? "text-cyan-200" : "text-slate-300")}>{format(home)}</span>
        <span className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-slate-400">{label}</span>
        <span className={cn("num font-semibold", stronger === "away" ? "text-violet-200" : "text-slate-300")}>{format(away)}</span>
      </div>
      <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-white/6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${homePct}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="h-full bg-gradient-to-r from-cyan-400 to-sky-500"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${100 - homePct}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
        />
      </div>
    </div>
  );
}

export function MatchScreen() {
  const { state, navigate, openMatch, toggleSave, toggleLeg, hasLeg, makePrediction, award, toast } = useApp();
  const match = useMemo(
    () => fixtures().find((m) => m.id === state.selectedMatchId) ?? SCRAYPR_MATCHES[0],
    [state.selectedMatchId]
  );
  const [tab, setTab] = useState<MatchTab>(state.matchTab);
  const saved = state.saved.includes(match.id);
  const existing = state.predictions.find((p) => p.matchId === match.id);

  const [pick, setPick] = useState<"HOME_WIN" | "DRAW" | "AWAY_WIN">("HOME_WIN");
  const [score, setScore] = useState("2 – 1");

  const others = fixtures()
    .filter((m) => m.id !== match.id)
    .slice(0, 4);

  const pickLabel =
    pick === "HOME_WIN" ? `${match.homeShort} Win` : pick === "DRAW" ? "Draw" : `${match.awayShort} Win`;

  const lockPick = () => {
    makePrediction(match.id, pickLabel, score);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      {/* Top row */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("fixtures")}>
          <ArrowLeft className="h-4 w-4" />
          Fixtures
        </Button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSave(match.id)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold ring-1 transition-colors cursor-pointer",
              saved ? "bg-amber-400/12 text-amber-200 ring-amber-300/35" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
            )}
          >
            <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
            {saved ? "Saved" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => toast("Link copied", `${match.homeShort} v ${match.awayShort}`, "success")}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/[0.03] px-3 text-[12.5px] font-semibold text-slate-300 ring-1 ring-white/8 transition-colors hover:text-white cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/8 bg-ink-900">
        <img src={STADIUM_BG} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/80 to-ink-950" />
        <div className="pointer-events-none absolute top-0 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-3xl" />

        <div className="relative p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[12px] text-slate-300">
            <LeagueMark leagueId={match.leagueId} size={18} />
            <span className="font-semibold">{match.leagueName}</span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-500" />
              {match.venue}
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              {match.dateLabel}, {match.kickoff}
            </span>
            {countdown(match.kickoffDate) && <Chip tone="cyan">{countdown(match.kickoffDate)}</Chip>}
          </div>

          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <Crest code={match.homeCode} name={match.homeShort} size={84} className="sm:scale-110" />
              <div>
                <div className="font-display text-lg font-bold text-white sm:text-2xl">{match.homeShort}</div>
                <div className="text-[11.5px] text-slate-400">Home · {match.form.homeWinRateAtHome}% win rate</div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <ConfidenceRing value={match.confidencePercent} size={96} tone={match.confidencePercent >= 88 ? "emerald" : "cyan"} />
              <Chip tone={match.confidencePercent >= 88 ? "emerald" : "cyan"}>{match.confidenceLevel} confidence</Chip>
            </div>

            <div className="flex flex-col items-center gap-3 text-center">
              <Crest code={match.awayCode} name={match.awayShort} size={84} className="sm:scale-110" />
              <div>
                <div className="font-display text-lg font-bold text-white sm:text-2xl">{match.awayShort}</div>
                <div className="text-[11.5px] text-slate-400">Away · {match.form.awayWinRateAway}% win rate</div>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-6 max-w-2xl">
            <ProbBar home={match.homeWinProb} draw={match.drawProb} away={match.awayWinProb} homeLabel={match.homeShort} awayLabel={match.awayShort} />
          </div>

          <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-[12.5px] font-semibold text-cyan-100 ring-1 ring-cyan-300/30">
              <AiOrb className="h-3.5 w-3.5 text-cyan-300" />
              {match.recommendedPick}
            </span>
            <span className="rounded-full bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-slate-300 ring-1 ring-white/8">
              {match.odds.valueEdgeLabel}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "analysis", label: "Analysis" },
              { value: "stats", label: "Stats" },
              { value: "odds", label: "Odds" },
            ]}
          />

          {tab === "analysis" && (
            <motion.div key="analysis" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              <div className="rounded-3xl panel p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                    <AiOrb className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-[15px] font-bold text-white">AI tactical breakdown</h3>
                    <p className="text-[11.5px] text-slate-400">Model read · {match.confidencePercent}% confidence</p>
                  </div>
                </div>
                <p className="mt-4 text-[14px] leading-relaxed text-slate-200">{match.aiSummary}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {match.keyInsights.map((insight) => (
                    <div key={insight} className="flex items-start gap-2.5 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/6">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                      <span className="text-[12.5px] leading-relaxed text-slate-300">{insight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Make a pick */}
              <div className="rounded-3xl panel p-5">
                <SectionHeader
                  title="Make a pick"
                  subtitle="Lock a call for points. One pick per fixture — change it any time before kick-off."
                  action={<Chip tone="gold">+40 pts</Chip>}
                />
                {existing ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-400/8 p-4 ring-1 ring-emerald-400/25">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                        <Target className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-[13.5px] font-semibold text-white">
                          Locked: {existing.pickedLabel} · {existing.predictedScore}
                        </div>
                        <div className="text-[11.5px] text-slate-400">Settled after full time · {existing.points} pts at stake</div>
                      </div>
                    </div>
                    <Chip tone="emerald">{existing.status === "open" ? "Open" : existing.status === "won" ? "Won" : "Lost"}</Chip>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {(["HOME_WIN", "DRAW", "AWAY_WIN"] as const).map((m) => {
                        const active = pick === m;
                        const label = m === "HOME_WIN" ? match.homeShort : m === "DRAW" ? "Draw" : match.awayShort;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setPick(m)}
                            className={cn(
                              "rounded-2xl px-3 py-3 text-center transition-all cursor-pointer",
                              active ? "bg-brand-soft ring-1 ring-cyan-300/60" : "bg-white/[0.03] ring-1 ring-white/8 hover:bg-white/[0.06]"
                            )}
                          >
                            <div className="truncate text-[12.5px] font-semibold text-white">{label}</div>
                            <div className="num mt-0.5 text-[11.5px] text-cyan-200">{modelPercent(match, m)}% model</div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="flex items-center gap-2 rounded-xl bg-ink-950/60 px-3 ring-1 ring-white/8 sm:w-44">
                        <span className="text-[11.5px] text-slate-500">Score</span>
                        <input
                          value={score}
                          onChange={(e) => setScore(e.target.value)}
                          aria-label="Predicted score"
                          className="num h-10 w-full bg-transparent text-right font-mono text-[14px] text-white focus:outline-none"
                        />
                      </div>
                      <Button variant="primary" size="lg" className="flex-1" onClick={lockPick}>
                        <Target className="h-4 w-4" />
                        Lock {pickLabel}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick add to slip */}
              <div className="rounded-3xl panel p-5">
                <SectionHeader title="Add to slip" subtitle="Tap a price to add it. One selection per match." />
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {(["HOME_WIN", "DRAW", "AWAY_WIN", "OVER_2_5", "BTTS_YES"] as MarketId[]).map((m) => (
                    <OddsChip key={m} match={match} market={m} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "stats" && (
            <motion.div key="stats" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              <div className="rounded-3xl panel p-5">
                <div className="mb-5 flex items-center justify-between text-[12px] font-semibold">
                  <span className="text-cyan-200">{match.homeShort}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-slate-500">Season averages</span>
                  <span className="text-violet-200">{match.awayShort}</span>
                </div>
                <div className="space-y-4">
                  <CompareRow label="Expected goals" home={match.stats.homeXG} away={match.stats.awayXG} format={(v) => v.toFixed(2)} />
                  <CompareRow label="Possession" home={match.stats.homePossession} away={match.stats.awayPossession} format={(v) => `${v}%`} />
                  <CompareRow label="Shots on target" home={match.stats.homeShotsOnTarget} away={match.stats.awayShotsOnTarget} format={(v) => v.toFixed(1)} />
                  <CompareRow label="Goals / game" home={match.stats.homeGoalsPerGame} away={match.stats.awayGoalsPerGame} format={(v) => v.toFixed(1)} />
                  <CompareRow label="Conceded / game" home={match.stats.homeConcededPerGame} away={match.stats.awayConcededPerGame} format={(v) => v.toFixed(2)} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl panel p-5">
                  <h3 className="font-display text-[14.5px] font-bold text-white">Recent form</h3>
                  <div className="mt-4 space-y-3">
                    {[
                      { team: match.homeShort, form: match.form.home, rate: `${match.form.homeWinRateAtHome}% at home` },
                      { team: match.awayShort, form: match.form.away, rate: `${match.form.awayWinRateAway}% away` },
                    ].map((side) => (
                      <div key={side.team} className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-semibold text-white">{side.team}</div>
                          <div className="text-[11.5px] text-slate-400">{side.rate}</div>
                        </div>
                        <FormPills form={side.form} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl panel p-5">
                  <h3 className="font-display text-[14.5px] font-bold text-white">Goals markets</h3>
                  <div className="mt-4 space-y-3">
                    {[
                      { label: "Over 2.5 goals", value: match.stats.over25Prob, tone: "from-emerald-400 to-teal-500" },
                      { label: "Both teams to score", value: match.stats.bttsProb, tone: "from-cyan-400 to-blue-500" },
                    ].map((g) => (
                      <div key={g.label}>
                        <div className="flex items-center justify-between text-[12.5px]">
                          <span className="text-slate-300">{g.label}</span>
                          <span className="num font-semibold text-white">{g.value}%</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/8">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${g.value}%` }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            className={cn("h-full rounded-full bg-gradient-to-r", g.tone)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* H2H */}
              <div className="rounded-3xl panel p-5">
                <SectionHeader title="Head to head" subtitle={`${match.h2h.played} meetings · ${match.h2h.avgGoals} goals a game`} />
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: match.homeShort, value: match.h2h.homeWins, tone: "text-cyan-200" },
                    { label: "Draws", value: match.h2h.draws, tone: "text-slate-200" },
                    { label: match.awayShort, value: match.h2h.awayWins, tone: "text-violet-200" },
                  ].map((b) => (
                    <div key={b.label} className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/6">
                      <div className={cn("num font-display text-2xl font-bold", b.tone)}>{b.value}</div>
                      <div className="mt-0.5 truncate text-[11.5px] text-slate-400">{b.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-2">
                  {match.h2h.lastMeetings.map((m) => (
                    <div key={m.date + m.score} className="flex items-center justify-between rounded-xl bg-white/[0.025] px-3.5 py-2.5 text-[12.5px] ring-1 ring-white/5">
                      <span className="text-slate-400">{m.date}</span>
                      <span className="num font-mono font-semibold text-white">{m.score}</span>
                      <span className={cn("font-medium", m.winner === "Draw" ? "text-slate-400" : "text-cyan-200")}>{m.winner}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "odds" && (
            <motion.div key="odds" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              <div className="rounded-3xl panel p-5">
                <SectionHeader
                  title="Markets and model edge"
                  subtitle="Edge compares the book's price with the model's fair price. Positive edge is the only thing worth playing."
                  action={<Chip tone="cyan">{match.odds.valueEdgeLabel.split(" ").slice(0, 1)} edge</Chip>}
                />

                {(["1X2", "Goals", "Both Teams"] as const).map((group) => (
                  <div key={group} className="mt-5">
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{group}</div>
                    <div className="divide-y divide-white/6 overflow-hidden rounded-2xl ring-1 ring-white/8">
                      {SELECTION_MARKETS.filter((m) => m.group === group).map((m) => {
                        const price = marketOdds(match, m.id);
                        const fair = fairOdds(match, m.id);
                        const edge = edgePercent(match, m.id);
                        const added = hasLeg(match.id, m.id);
                        const label =
                          m.id === "HOME_WIN" ? `${match.homeShort} win` : m.id === "AWAY_WIN" ? `${match.awayShort} win` : m.label;
                        return (
                          <div key={m.id} className="flex items-center gap-3 bg-white/[0.02] px-3.5 py-3">
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13px] font-semibold text-white">{label}</div>
                              <div className="num mt-0.5 text-[11.5px] text-slate-400">
                                Model {modelPercent(match, m.id)}% · fair {fmtOdds(fair)}
                              </div>
                            </div>
                            <span
                              className={cn(
                                "num hidden rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset sm:inline-flex",
                                edge > 0 ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30" : "bg-white/[0.04] text-slate-400 ring-white/10"
                              )}
                            >
                              {edge > 0 ? `+${edge}%` : `${edge}%`}
                            </span>
                            <span className="num w-14 text-right font-mono text-[14px] font-bold text-white">{fmtOdds(price)}</span>
                            <button
                              type="button"
                              onClick={() => toggleLeg(match.id, m.id)}
                              aria-label={added ? "Remove from slip" : "Add to slip"}
                              className={cn(
                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-all cursor-pointer",
                                added
                                  ? "bg-brand-soft text-cyan-200 ring-cyan-300/50"
                                  : "bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-white/[0.08] hover:text-white"
                              )}
                            >
                              {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <p className="mt-4 text-[11.5px] leading-relaxed text-slate-500">
                  Under 2.5 and BTTS No are model-derived prices (5% house margin), not published feed prices. The engine marks
                  derived prices so a slip never hides an estimate.
                </p>
              </div>

              <div className="rounded-3xl panel p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-[14.5px] font-bold text-white">Value read</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-300">
                      {match.odds.valueEdgeLabel}. The engine only builds codes from legs where the model probability and the
                      price agree — disagreement lowers confidence and keeps the leg out of the Sure tier.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Rail */}
        <aside className="space-y-4 xl:col-span-4">
          <div className="rounded-3xl panel p-5">
            <SectionHeader title="Quick slip" subtitle="Tap a price to add it to your slip" />
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["HOME_WIN", "DRAW", "AWAY_WIN"] as MarketId[]).map((m) => (
                <OddsChip key={m} match={match} market={m} />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["OVER_2_5", "BTTS_YES"] as MarketId[]).map((m) => (
                <OddsChip key={m} match={match} market={m} />
              ))}
            </div>
            <Button variant="primary" className="mt-4 w-full" onClick={() => navigate("slip")}>
              Open slip
            </Button>
            <button
              type="button"
              onClick={() => {
                award("ai_analysis", `AI analysis read — ${match.homeShort} v ${match.awayShort}`);
              }}
              className="mt-2 w-full rounded-xl py-2 text-center text-[12px] font-semibold text-slate-400 transition-colors hover:text-cyan-300 cursor-pointer"
            >
              Mark analysis as read · +10 pts
            </button>
          </div>

          <div className="rounded-3xl panel p-5">
            <SectionHeader title="More on the board" />
            <div className="mt-4 space-y-2">
              {others.map((m: MatchData) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openMatch(m.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.03] p-3 text-left ring-1 ring-white/6 transition-colors hover:ring-cyan-300/30 cursor-pointer"
                >
                  <Teams match={m} size={30} />
                  <span className="num shrink-0 text-[12px] font-semibold text-cyan-200">{m.confidencePercent}%</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-brand-soft p-5 ring-1 ring-cyan-300/20">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-200">Best angle</div>
            <div className="mt-1.5 font-display text-[17px] font-bold text-white">{match.bestAngleTag.replace(" ↗", "")}</div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-300">{match.recommendedPick}</p>
            <div className="mt-3 text-[11.5px] text-slate-400">
              Market: {MARKET_BY_ID.HOME_WIN.group} · {modelPercent(match, "HOME_WIN")}% home
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
