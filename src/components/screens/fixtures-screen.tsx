import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown, Bookmark, Calendar, Search, X } from "lucide-react";
import { SCRAYPR_LEAGUES, type MatchData } from "../../data/scraypr-data";
import { fixtures } from "../../lib/fixtures";
import { LIVE_MATCHES } from "../../data/board";
import { LeagueMark } from "../brand";
import { Button, Chip, EmptyState, SectionHeader, Segmented } from "../ui";
import { FixtureCard, LiveRail } from "../match";
import { useApp } from "../../store/app-store";
import { cn, countdown } from "../../lib/format";
import type { LeagueId } from "../../types";

type Day = "today" | "tomorrow" | "week";
type Sort = "kickoff" | "confidence" | "goals";

const DAYS: { value: Day; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "week", label: "This week" },
];

export function FixturesScreen() {
  const { state, setLeagueFilter, navigate } = useApp();
  const [day, setDay] = useState<Day>("today");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("kickoff");
  const [savedOnly, setSavedOnly] = useState(false);

  const all = useMemo(() => fixtures(), []);

  const counts = useMemo(
    () => ({
      today: all.filter((m) => m.dayBucket === "today").length,
      tomorrow: all.filter((m) => m.dayBucket === "tomorrow").length,
      week: all.filter((m) => m.dayBucket === "week").length,
    }),
    [all]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter((m) => {
      if (m.dayBucket !== day) return false;
      if (state.leagueFilter !== "all" && m.leagueId !== state.leagueFilter) return false;
      if (savedOnly && !state.saved.includes(m.id)) return false;
      if (!q) return true;
      return (
        m.homeTeam.toLowerCase().includes(q) ||
        m.awayTeam.toLowerCase().includes(q) ||
        m.leagueName.toLowerCase().includes(q) ||
        m.venue.toLowerCase().includes(q)
      );
    });
    const sorted = [...list];
    if (sort === "confidence") sorted.sort((a, b) => b.confidencePercent - a.confidencePercent);
    if (sort === "goals") sorted.sort((a, b) => b.stats.over25Prob - a.stats.over25Prob);
    if (sort === "kickoff") sorted.sort((a, b) => (a.kickoffDate ?? "").localeCompare(b.kickoffDate ?? ""));
    return sorted;
  }, [all, day, query, savedOnly, sort, state.leagueFilter, state.saved]);

  const nextUp: MatchData | undefined = filtered[0];

  return (
    <div className="grid gap-6 pb-24 xl:grid-cols-12 lg:pb-10">
      <div className="space-y-4 xl:col-span-8 2xl:col-span-9">
        {/* Controls */}
        <div className="rounded-3xl panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              value={day}
              onChange={setDay}
              options={DAYS.map((d) => ({
                value: d.value,
                label: (
                  <>
                    {d.label}
                    <span className="num rounded-full bg-white/8 px-1.5 py-0.2 text-[10.5px] text-slate-300">{counts[d.value]}</span>
                  </>
                ),
              }))}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSavedOnly((v) => !v)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold ring-1 transition-colors cursor-pointer",
                  savedOnly ? "bg-amber-400/12 text-amber-200 ring-amber-300/35" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
                )}
              >
                <Bookmark className={cn("h-3.5 w-3.5", savedOnly && "fill-current")} />
                Saved
                <span className="num text-[11px] text-slate-400">{state.saved.length}</span>
              </button>
              <button
                type="button"
                onClick={() => setSort((s) => (s === "kickoff" ? "confidence" : s === "confidence" ? "goals" : "kickoff"))}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/[0.03] px-3 text-[12.5px] font-semibold text-slate-300 ring-1 ring-white/8 transition-colors hover:text-white cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sort === "kickoff" ? "Kick-off" : sort === "confidence" ? "Confidence" : "Goals"}
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-ink-950/60 px-3 ring-1 ring-white/8 focus-within:ring-cyan-300/50">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, league or venue…"
              className="h-10 w-full bg-transparent text-[13.5px] text-white placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-slate-500 hover:text-white cursor-pointer" aria-label="Clear search">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* League pills */}
          <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setLeagueFilter("all")}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 transition-colors cursor-pointer",
                state.leagueFilter === "all" ? "bg-brand text-white ring-transparent" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
              )}
            >
              All leagues
            </button>
            {SCRAYPR_LEAGUES.map((l) => {
              const active = state.leagueFilter === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLeagueFilter(active ? "all" : (l.id as LeagueId))}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-3 pl-1.5 text-[12px] font-semibold ring-1 transition-colors cursor-pointer",
                    active ? "bg-brand-soft text-white ring-cyan-300/50" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
                  )}
                >
                  <LeagueMark leagueId={l.id} size={16} />
                  {l.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Next up strip */}
        {nextUp && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-soft px-4 py-3 ring-1 ring-cyan-300/20">
            <div className="flex items-center gap-2.5 text-[13px]">
              <Calendar className="h-4 w-4 text-cyan-300" />
              <span className="text-slate-300">Next on the board:</span>
              <span className="font-semibold text-white">
                {nextUp.homeShort} v {nextUp.awayShort}
              </span>
              <Chip tone="cyan">{countdown(nextUp.kickoffDate) || nextUp.kickoff}</Chip>
            </div>
            <span className="text-[12px] text-slate-400">
              {filtered.length} {filtered.length === 1 ? "fixture" : "fixtures"} shown
            </span>
          </div>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="Nothing matches those filters"
            body="Try another day, clear the league filter, or search for a different club."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setSavedOnly(false);
                  setLeagueFilter("all");
                  setDay("today");
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <motion.div layout className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((m) => (
                <FixtureCard key={m.id} match={m} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Rail */}
      <aside className="space-y-4 xl:col-span-4 2xl:col-span-3">
        <div className="rounded-3xl panel p-5">
          <SectionHeader title="Live now" subtitle="In-play scores and xG" action={<Chip tone="rose">● Live</Chip>} />
          <div className="mt-4">
            <LiveRail matches={LIVE_MATCHES} />
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-slate-500">
            Live matches are shown for context. The engine only prices pre-match markets.
          </p>
        </div>

        <div className="rounded-3xl panel p-5">
          <SectionHeader title="Model pulse" subtitle="How today's board is shaped" />
          <div className="mt-4 space-y-3">
            {[
              { label: "Average confidence", value: 83, tone: "from-cyan-400 to-blue-500" },
              { label: "Home wins favoured", value: 71, tone: "from-violet-400 to-fuchsia-500" },
              { label: "Over 2.5 leaning", value: 74, tone: "from-emerald-400 to-teal-500" },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-slate-300">{row.label}</span>
                  <span className="num font-semibold text-white">{row.value}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div className={cn("h-full rounded-full bg-gradient-to-r", row.tone)} style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Button variant="soft" size="sm" className="mt-4 w-full" onClick={() => navigate("picks")}>
            See today's codes
          </Button>
        </div>
      </aside>
    </div>
  );
}
