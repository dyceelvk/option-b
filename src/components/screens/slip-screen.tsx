import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkCheck,
  Lock,
  ShieldCheck,
  Ticket,
  Trash2,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { AiOrb } from "../icons";
import { Button, Chip, ConfidenceRing, EmptyState, SectionHeader, Segmented } from "../ui";
import { BookingCodeBox, CodeTicket } from "../match";
import { Crest } from "../brand";
import { useApp } from "../../store/app-store";
import { edgePercent, matchById, riskBandClasses, selectionRiskBand } from "../../lib/slip";
import { cn, naira, odds as fmtOdds } from "../../lib/format";

const STAKES = [500, 1_000, 2_000, 5_000, 10_000];

export function SlipScreen() {
  const {
    state,
    pricedLegs,
    slipOdds,
    slipHitChance,
    slipRisk,
    toggleLeg,
    clearSlip,
    setStake,
    mint,
    saveSlip,
    codes,
    navigate,
    openMatch,
    addCodeToSlip,
  } = useApp();
  const [mode, setMode] = useState<"slip" | "ai">("slip");
  const [busy, setBusy] = useState(false);

  const slipKey = useMemo(() => [...state.slip.map((l) => l.id)].sort().join("|"), [state.slip]);
  const minted = state.minted[slipKey];
  const risk = riskBandClasses(slipRisk);
  const potentialReturn = Math.round(state.stake * slipOdds);
  const profit = potentialReturn - state.stake;
  const valueLegs = pricedLegs.filter((l) => {
    const m = matchById(l.matchId);
    return m ? edgePercent(m, l.marketId) > 0 : false;
  });

  const handleMint = () => {
    if (pricedLegs.length === 0) return;
    setBusy(true);
    window.setTimeout(() => {
      mint(slipKey);
      setBusy(false);
    }, 650);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            {
              value: "slip",
              label: (
                <>
                  <Ticket className="h-3.5 w-3.5" />
                  My slip
                  <span className="num rounded-full bg-white/8 px-1.5 text-[10.5px] text-slate-300">{pricedLegs.length}</span>
                </>
              ),
            },
            { value: "ai", label: <><AiOrb className="h-3.5 w-3.5" />AI codes</> },
          ]}
        />
        <span className="text-[12px] text-slate-400">Real fixtures, real prices — static preview</span>
      </div>

      {mode === "ai" ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {codes.map((code) => {
            const locked = state.plan === "starter" && code.tier !== "sure";
            return (
              <CodeTicket key={code.id} code={code} locked={locked} onLocked={() => navigate("premium")} compact />
            );
          })}
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            {pricedLegs.length === 0 ? (
              <EmptyState
                icon={<Ticket className="h-5 w-5" />}
                title="Your slip is empty"
                body="Add a price from any fixture, or load one of the engine's codes and adjust it from there."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="primary" onClick={() => addCodeToSlip(codes[0])}>
                      <ShieldCheck className="h-4 w-4" />
                      Load Sure 2
                    </Button>
                    <Button variant="secondary" onClick={() => navigate("fixtures")}>
                      Browse fixtures
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-3xl panel-raised">
                <div className="flex items-center justify-between gap-3 p-5 pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      {pricedLegs.length} {pricedLegs.length === 1 ? "leg" : "legs"} · {slipOdds.toFixed(2)}×
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-slate-400">Accumulators multiply — every leg raises the risk.</p>
                  </div>
                  <button
                    type="button"
                    onClick={clearSlip}
                    className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-semibold text-slate-400 ring-1 ring-white/8 transition-colors hover:bg-rose-500/10 hover:text-rose-200 hover:ring-rose-400/30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>
                </div>

                <div className="divide-y divide-white/6 border-y border-white/6 bg-ink-950/35">
                  {pricedLegs.map((leg) => {
                    const fixture = matchById(leg.matchId);
                    const band = riskBandClasses(selectionRiskBand(leg.probability * 100));
                    return (
                      <motion.div
                        key={leg.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 px-5 py-3.5"
                      >
                        <div className="flex shrink-0 items-center -space-x-1.5">
                          <Crest code={fixture?.homeCode ?? ""} name={fixture?.homeShort} size={26} />
                          <Crest code={fixture?.awayCode ?? ""} name={fixture?.awayShort} size={26} className="rounded-full bg-ink-950 ring-2 ring-ink-950" />
                        </div>
                        <button type="button" onClick={() => openMatch(leg.matchId)} className="min-w-0 flex-1 text-left cursor-pointer">
                          <div className="truncate text-[13.5px] font-semibold text-white">{leg.matchLabel}</div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-slate-400">
                            <span className="font-medium text-cyan-200">{leg.marketLabel}</span>
                            <span>·</span>
                            <span>{leg.kickoff}</span>
                          </div>
                        </button>
                        <span className={cn("hidden rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset sm:inline-flex", band.bg, band.text, band.border)}>
                          {Math.round(leg.probability * 100)}% · {selectionRiskBand(leg.probability * 100)}
                        </span>
                        <span className="num w-12 text-right font-mono text-[14px] font-bold text-white">{fmtOdds(leg.odds)}</span>
                        <button
                          type="button"
                          onClick={() => toggleLeg(leg.matchId, leg.marketId)}
                          aria-label="Remove leg"
                          className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white/6 hover:text-white cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="ticket-tear p-5">
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div>
                      <label htmlFor="stake" className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Stake
                      </label>
                      <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-ink-950/70 px-3 ring-1 ring-white/10 focus-within:ring-cyan-300/50">
                        <span className="font-display text-[15px] font-bold text-slate-400">₦</span>
                        <input
                          id="stake"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={100}
                          value={state.stake}
                          onChange={(e) => setStake(Number(e.target.value))}
                          className="num h-11 w-full bg-transparent font-mono text-[16px] font-bold text-white focus:outline-none"
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {STAKES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setStake(s)}
                            className={cn(
                              "num rounded-lg px-2.5 py-1 text-[11.5px] font-semibold ring-1 transition-colors cursor-pointer",
                              state.stake === s ? "bg-brand-soft text-white ring-cyan-300/50" : "bg-white/[0.03] text-slate-400 ring-white/8 hover:text-white"
                            )}
                          >
                            {naira(s)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:pl-4">
                      <ConfidenceRing value={slipHitChance} size={76} label="hit est." tone={slipRisk === "Low" ? "emerald" : slipRisk === "Moderate" ? "cyan" : "amber"} />
                      <div>
                        <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">Potential return</div>
                        <div className="num mt-0.5 font-display text-3xl font-bold text-white">{naira(potentialReturn)}</div>
                        <div className="num mt-0.5 text-[12px] text-emerald-300">+{naira(profit)} profit</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-inset", risk.bg, risk.text, risk.border)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", risk.dot)} />
                      {slipRisk} risk
                    </span>
                    <Chip tone="neutral">
                      {valueLegs.length} of {pricedLegs.length} legs with positive edge
                    </Chip>
                  </div>

                  {minted && (
                    <div className="mt-4">
                      <BookingCodeBox code={minted} label="Slip code" />
                    </div>
                  )}

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Button variant="primary" size="lg" className="flex-1" onClick={handleMint} disabled={busy}>
                      <Ticket className="h-4 w-4" />
                      {busy ? "Minting…" : minted ? "Mint again" : "Mint booking code"}
                    </Button>
                    <Button variant="secondary" size="lg" onClick={saveSlip}>
                      <BookmarkCheck className="h-4 w-4" />
                      Save slip
                    </Button>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-500">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/80" />
                    <span>
                      Hit chance assumes independent legs and is an estimate, not a promise. Points are loyalty, not money.
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Rail */}
          <aside className="space-y-4 xl:col-span-5">
            {pricedLegs.length > 0 && (
              <div className="rounded-3xl panel p-5">
                <SectionHeader title="Slip analysis" subtitle="What the engine thinks of this combination" />
                <div className="mt-4 space-y-2.5">
                  {pricedLegs.map((leg) => {
                    const m = matchById(leg.matchId);
                    const edge = m ? edgePercent(m, leg.marketId) : 0;
                    return (
                      <div key={leg.id} className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[12.5px] font-semibold text-white">
                            {leg.matchLabel} · <span className="text-cyan-200">{leg.marketLabel}</span>
                          </span>
                          <span className={cn("num shrink-0 text-[11.5px] font-semibold", edge > 0 ? "text-emerald-300" : "text-slate-400")}>
                            {edge > 0 ? `+${edge}%` : `${edge}%`} edge
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11.5px] text-slate-400">{leg.reason}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-3xl panel p-5">
              <SectionHeader title="Engine codes" subtitle="Load one and edit from there" />
              <div className="mt-4 space-y-2.5">
                {codes.map((code) => {
                  const locked = state.plan === "starter" && code.tier !== "sure";
                  const Icon = code.tier === "sure" ? ShieldCheck : code.tier === "value" ? TrendingUp : Zap;
                  const tone = code.tier === "sure" ? "text-emerald-300" : code.tier === "value" ? "text-cyan-300" : "text-violet-300";
                  return (
                    <div key={code.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/6">
                      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/6", tone)}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-white">{code.title}</span>
                          {locked && <Lock className="h-3 w-3 text-slate-500" />}
                        </div>
                        <div className="num text-[11.5px] text-slate-400">
                          {code.legs.length} legs · {code.combinedOdds.toFixed(2)}× · {code.hitChance.toFixed(0)}% est.
                        </div>
                      </div>
                      <Button variant="soft" size="sm" onClick={() => addCodeToSlip(code)}>
                        Load
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl panel p-5">
              <SectionHeader title="Saved slips" subtitle={`${state.savedSlips.length} stored in this session`} />
              {state.savedSlips.length === 0 ? (
                <p className="mt-4 text-[12.5px] text-slate-400">Nothing saved yet. Mint a code, then hit “Save slip”.</p>
              ) : (
                <div className="mt-4 space-y-2">
                  {state.savedSlips.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] px-3.5 py-3 ring-1 ring-white/6">
                      <div>
                        <div className="num font-mono text-[14px] font-bold tracking-[0.14em] text-white">{s.code}</div>
                        <div className="num mt-0.5 text-[11.5px] text-slate-400">
                          {s.legs.length} legs · {s.odds.toFixed(2)}× · {naira(s.stake)} · {s.at}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate("chat")}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        Share
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {state.plan === "starter" && (
              <div className="rounded-3xl bg-brand-soft p-5 ring-1 ring-cyan-300/20">
                <div className="font-display text-[15px] font-bold text-white">Want Value and Moonshot codes?</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">
                  Premium unlocks every tier, the Value Engine and 2× points. Elite adds the custom builder.
                </p>
                <Button variant="primary" size="sm" className="mt-3" onClick={() => navigate("premium")}>
                  See plans
                </Button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
