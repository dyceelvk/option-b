import { useState } from "react";
import { Ticket } from "lucide-react";
import { AiOrb } from "../icons";
import { SCRAYPR_MATCHES } from "../../data/scraypr-data";
import { Button, Chip, ConfidenceRing, CopyButton, FormPills, ProbBar, SectionHeader, Segmented, Stat, Toggle } from "../ui";
import { OddsChip, Teams } from "../match";
import { Crest, LeagueMark, Logo } from "../brand";
import { cn } from "../../lib/format";

const INKS = [
  { name: "ink-950", value: "#030613", cls: "bg-ink-950" },
  { name: "ink-900", value: "#050816", cls: "bg-ink-900" },
  { name: "ink-850", value: "#080D22", cls: "bg-ink-850" },
  { name: "ink-800", value: "#0B1129", cls: "bg-ink-800" },
  { name: "ink-700", value: "#101935", cls: "bg-ink-700" },
  { name: "ink-600", value: "#16224A", cls: "bg-ink-600" },
  { name: "ink-500", value: "#1F2E62", cls: "bg-ink-500" },
];

const BRAND = [
  { name: "cyan", value: "#22D3EE", cls: "bg-cyan-400" },
  { name: "blue", value: "#3B82F6", cls: "bg-blue-500" },
  { name: "violet", value: "#A855F7", cls: "bg-violet-500" },
  { name: "sure", value: "#34D399", cls: "bg-emerald-400" },
  { name: "moon", value: "#E879F9", cls: "bg-fuchsia-400" },
  { name: "gold", value: "#FBBF24", cls: "bg-amber-400" },
  { name: "risk", value: "#FB7185", cls: "bg-rose-400" },
];

const TONES = ["neutral", "cyan", "blue", "violet", "emerald", "amber", "rose", "gold"] as const;

export function UiKitScreen() {
  const [seg, setSeg] = useState<"a" | "b" | "c">("a");
  const [on, setOn] = useState(true);
  const match = SCRAYPR_MATCHES[0];

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <section className="relative overflow-hidden rounded-3xl panel p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-violet-600/14 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <Chip tone="violet">Design system</Chip>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Midnight pitch — a dark, data-first system.
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-400">
              Navy-black surfaces, a cyan→blue→violet brand ribbon, hairline borders and tabular numerals. Colour is reserved
              for meaning: cyan for the model, emerald for safe, violet for value, amber for points, rose for risk.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ring-white/8">
            <Logo size={44} />
            <div>
              <div className="font-display text-[14px] font-bold text-white">S-ribbon mark</div>
              <div className="text-[11.5px] text-slate-400">Brand asset, unchanged</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Colour */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Colour" subtitle="Ink scale for surfaces, brand ribbon for actions, semantics for data" />
          <div className="mt-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Ink</div>
            <div className="mt-2 grid grid-cols-7 gap-2">
              {INKS.map((c) => (
                <div key={c.name}>
                  <div className={cn("h-12 rounded-xl ring-1 ring-white/10", c.cls)} />
                  <div className="mt-1.5 text-[10.5px] font-medium text-slate-300">{c.name}</div>
                  <div className="num font-mono text-[10px] text-slate-500">{c.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Brand & semantics</div>
            <div className="mt-2 grid grid-cols-7 gap-2">
              {BRAND.map((c) => (
                <div key={c.name}>
                  <div className={cn("h-12 rounded-xl", c.cls)} />
                  <div className="mt-1.5 text-[10.5px] font-medium text-slate-300">{c.name}</div>
                  <div className="num font-mono text-[10px] text-slate-500">{c.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Ribbon</div>
            <div className="mt-2 h-10 rounded-xl bg-brand" />
            <div className="mt-2 h-10 rounded-xl bg-brand-soft ring-1 ring-cyan-300/25" />
          </div>
        </section>

        {/* Type */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Type" subtitle="Sora for display, Inter for UI, JetBrains Mono for odds and codes" />
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/6">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">Display · Sora</div>
              <div className="mt-1 font-display text-3xl font-bold tracking-tight text-white">Predict · Win · Enjoy</div>
              <div className="mt-1 font-display text-lg font-bold text-white">Match analysis</div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/6">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">UI · Inter</div>
              <p className="mt-1 text-[14px] leading-relaxed text-slate-200">
                The engine de-vigs every market it reads, then checks that 1X2, totals and both-teams markets agree before
                it trusts a leg.
              </p>
              <p className="mt-1 text-[12px] text-slate-400">Secondary copy sits at 12–13px with 1.6 line height.</p>
            </div>
            <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/6">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">Numerals · JetBrains Mono</div>
              <div className="num mt-1 flex flex-wrap items-baseline gap-4 font-mono text-white">
                <span className="text-2xl font-bold">1.62</span>
                <span className="text-2xl font-bold tracking-[0.18em]">SC7K4Q9M</span>
                <span className="text-lg text-cyan-200">₦20,040</span>
              </div>
              <div className="mt-1 text-[11.5px] text-slate-500">Tabular figures everywhere a number can change.</div>
            </div>
          </div>
        </section>

        {/* Buttons + chips */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Buttons & chips" />
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Button variant="primary">
              <Ticket className="h-4 w-4" />
              Mint booking code
            </Button>
            <Button variant="secondary">Load into slip</Button>
            <Button variant="soft">Rescan</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Sign out</Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="sm">
              Small
            </Button>
            <Button variant="primary" size="md">
              Medium
            </Button>
            <Button variant="primary" size="lg">
              Large
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {TONES.map((t) => (
              <Chip key={t} tone={t}>
                {t}
              </Chip>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Segmented
              value={seg}
              onChange={setSeg}
              options={[
                { value: "a", label: "Analysis" },
                { value: "b", label: "Stats" },
                { value: "c", label: "Odds" },
              ]}
            />
            <CopyButton value="SC7K4Q9M" />
          </div>
          <div className="mt-4 max-w-sm">
            <Toggle checked={on} onChange={setOn} label="Push notifications" hint="Lineup alerts and settled picks" />
          </div>
        </section>

        {/* Data viz */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Data display" subtitle="Probability, confidence, form and prices" />
          <div className="mt-4 space-y-5">
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Probability bar</div>
              <ProbBar home={match.homeWinProb} draw={match.drawProb} away={match.awayWinProb} homeLabel={match.homeShort} awayLabel={match.awayShort} />
            </div>
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Confidence ring</div>
              <div className="flex flex-wrap items-center gap-5">
                <ConfidenceRing value={89} size={76} label="confidence" tone="emerald" />
                <ConfidenceRing value={85} size={64} label="conf." tone="cyan" />
                <ConfidenceRing value={53} size={56} label="hit est." tone="violet" />
                <ConfidenceRing value={34} size={48} tone="amber" />
              </div>
            </div>
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Odds chips</div>
              <div className="grid max-w-md grid-cols-5 gap-1.5">
                <OddsChip match={match} market="HOME_WIN" />
                <OddsChip match={match} market="DRAW" />
                <OddsChip match={match} market="AWAY_WIN" />
                <OddsChip match={match} market="OVER_2_5" />
                <OddsChip match={match} market="BTTS_YES" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Form</div>
                <FormPills form={match.form.home} />
              </div>
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Stat</div>
                <Stat label="Total odds" value="4.20×" hint="3 legs" />
              </div>
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Teams</div>
                <Teams match={match} size={34} />
              </div>
            </div>
          </div>
        </section>

        {/* Surfaces */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Surfaces" subtitle="Two elevations, one ticket motif" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl panel p-4">
              <div className="font-display text-[13.5px] font-bold text-white">panel</div>
              <p className="mt-1 text-[12px] text-slate-400">Default container. Hairline border, soft inner highlight.</p>
            </div>
            <div className="rounded-2xl panel-raised p-4">
              <div className="font-display text-[13.5px] font-bold text-white">panel-raised</div>
              <p className="mt-1 text-[12px] text-slate-400">For the one thing that matters on a screen.</p>
            </div>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl panel-raised">
            <div className="p-4">
              <div className="flex items-center gap-2">
                <AiOrb className="h-4 w-4 text-cyan-300" />
                <span className="font-display text-[13.5px] font-bold text-white">Ticket</span>
              </div>
              <p className="mt-1 text-[12px] text-slate-400">The slip uses a perforated tear line — the product's signature object.</p>
            </div>
            <div className="ticket-tear px-4 py-3">
              <div className="num flex items-center justify-between text-[12.5px] text-slate-300">
                <span>Total odds</span>
                <span className="font-mono font-bold text-white">4.20×</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Crest code="MUN" name="Manchester United" size={48} />
            <Crest code="BAR" name="Barcelona" size={48} />
            <Crest code="TOT" name="Tottenham" size={48} />
            <Crest code="XXX" name="Unknown FC" size={48} />
            <LeagueMark leagueId="premier-league" size={32} />
            <LeagueMark leagueId="laliga" size={32} />
            <LeagueMark leagueId="ucl" size={32} />
          </div>
        </section>

        {/* Motion */}
        <section className="rounded-3xl panel p-5 xl:col-span-6">
          <SectionHeader title="Motion" subtitle="Short, springy, and never in the way of a number" />
          <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-slate-300">
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              Bars and rings ease out over 600–900ms so a value visibly arrives rather than popping.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              Navigation highlights use a shared-layout spring; nothing else moves on tab change.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              Loading is a thin scan line and inline shimmer — no full-screen spinners.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              Everything respects <code className="rounded bg-white/6 px-1 font-mono text-[12px]">prefers-reduced-motion</code>.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
