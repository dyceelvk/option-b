import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CreditCard, Crown, Coins, Minus, ShieldCheck, Zap } from "lucide-react";
import { AiOrb } from "../icons";
import { COMPARISON, LIMITS, NAIRA_PER_USD, PLANS, PLAN_ORDER, RAILS, type Rail } from "../../data/plans";
import { Button, Chip, Modal, SectionHeader } from "../ui";
import { useApp } from "../../store/app-store";
import { cn, naira } from "../../lib/format";
import type { PlanId } from "../../types";

function renderLimit(plan: PlanId, key: (typeof COMPARISON)[number]["key"]) {
  const limits = LIMITS[plan];
  if (key === "tiers") {
    return (
      <span className="flex flex-wrap justify-center gap-1">
        {limits.allowedTiers.map((t) => (
          <span key={t} className="rounded-md bg-white/6 px-1.5 py-0.5 text-[10.5px] font-semibold capitalize text-slate-200">
            {t}
          </span>
        ))}
      </span>
    );
  }
  const value = limits[key];
  if (typeof value === "boolean") {
    return value ? <Check className="mx-auto h-4 w-4 text-emerald-400" /> : <Minus className="mx-auto h-4 w-4 text-slate-600" />;
  }
  if (typeof value !== "number") return "—";
  if (key === "earlyAccessMinutes") return value ? `${value} min` : "—";
  if (key === "pointsMultiplier") return `${value}×`;
  if (key === "payoutFromPoints") return naira(value);
  return String(value);
}

export function PremiumScreen() {
  const { state, setPlan } = useApp();
  const [checkout, setCheckout] = useState<PlanId | null>(null);
  const [rail, setRail] = useState<Rail["id"]>("korapay");
  const [processing, setProcessing] = useState(false);

  const openCheckout = (plan: PlanId) => {
    setRail("korapay");
    setCheckout(plan);
  };

  const complete = () => {
    if (!checkout) return;
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      setPlan(checkout);
      setCheckout(null);
    }, 900);
  };

  const selected = checkout ? PLANS[checkout] : null;
  const railInfo = RAILS.find((r) => r.id === rail)!;
  const pointsShort = selected ? state.points < selected.pointsPrice : false;

  return (
    <div className="space-y-7 pb-24 lg:pb-10">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl panel p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-600/16 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <Chip tone="violet">
              <Crown className="h-3 w-3" />
              Scraypr Premium
            </Chip>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              The full engine, every market, no waiting.
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-400">
              Three plans, three rails, one state machine. A plan activates only from a signature-verified webhook or a
              server-to-server verify — never from a client claim.
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ring-white/8">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">Current plan</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-display text-lg font-bold text-white capitalize">{state.plan}</span>
              <Chip tone={state.plan === "starter" ? "neutral" : "emerald"}>{LIMITS[state.plan].pointsMultiplier}× pts</Chip>
            </div>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="grid gap-4 lg:grid-cols-3">
        {PLAN_ORDER.map((id, i) => {
          const plan = PLANS[id];
          const current = state.plan === id;
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className={cn(
                "relative flex flex-col overflow-hidden rounded-3xl p-6",
                plan.highlight
                  ? "bg-gradient-to-b from-cyan-500/12 via-ink-800/80 to-ink-900 ring-1 ring-cyan-300/40 shadow-[0_30px_80px_-40px_rgba(34,211,238,0.5)]"
                  : "panel"
              )}
            >
              {plan.highlight && (
                <span className="absolute top-4 right-4">
                  <Chip tone="cyan">Most popular</Chip>
                </span>
              )}
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl ring-1",
                    id === "starter" && "bg-white/6 text-slate-300 ring-white/10",
                    id === "premium" && "bg-brand-soft text-cyan-200 ring-cyan-300/30",
                    id === "elite" && "bg-violet-500/14 text-violet-200 ring-violet-400/30"
                  )}
                >
                  {id === "starter" ? <AiOrb className="h-4 w-4" /> : id === "premium" ? <Crown className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                </span>
                <h3 className="font-display text-lg font-bold text-white">{plan.name}</h3>
              </div>
              <p className="mt-2 text-[12.5px] text-slate-400">{plan.tagline}</p>

              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="num font-display text-4xl font-bold tracking-tight text-white">
                  {plan.priceNgn === 0 ? "Free" : naira(plan.priceNgn)}
                </span>
                {plan.priceNgn > 0 && <span className="text-[12.5px] text-slate-400">/ month</span>}
              </div>
              <div className="mt-1 text-[12px] text-slate-500">
                {plan.pointsPrice > 0 ? `or ${plan.pointsPrice.toLocaleString()} points` : "No card needed"}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.entitlements.map((e) => (
                  <li key={e} className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                {current ? (
                  <Button variant="secondary" size="lg" className="w-full" disabled>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Current plan
                  </Button>
                ) : id === "starter" ? (
                  <Button variant="ghost" size="lg" className="w-full ring-1 ring-white/10" onClick={() => setPlan("starter")}>
                    Downgrade to Starter
                  </Button>
                ) : (
                  <Button variant={plan.highlight ? "primary" : "secondary"} size="lg" className="w-full" onClick={() => openCheckout(id)}>
                    {state.plan === "elite" ? `Switch to ${plan.name}` : `Upgrade to ${plan.name}`}
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Comparison */}
      <section className="rounded-3xl panel p-5">
        <SectionHeader title="What each plan unlocks" subtitle="Limits are enforced server-side" />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-white/8 text-left">
                <th className="py-3 pr-4 font-medium text-slate-400">Feature</th>
                {PLAN_ORDER.map((id) => (
                  <th key={id} className={cn("px-3 py-3 text-center font-display font-bold", state.plan === id ? "text-cyan-200" : "text-white")}>
                    {PLANS[id].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {COMPARISON.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 text-slate-300">{row.label}</td>
                  {PLAN_ORDER.map((id) => (
                    <td key={id} className={cn("num px-3 py-3 text-center font-medium", state.plan === id ? "bg-cyan-400/[0.04] text-white" : "text-slate-300")}>
                      {renderLimit(id, row.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rails */}
      <section className="space-y-4">
        <SectionHeader title="Three rails, one state machine" subtitle="No single vendor. If a rail has no keys, the UI says so instead of faking a charge." />
        <div className="grid gap-4 md:grid-cols-3">
          {RAILS.map((r) => (
            <div key={r.id} className="rounded-3xl panel p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                  {r.id === "korapay" ? <CreditCard className="h-4 w-4" /> : r.id === "crypto" ? <ShieldCheck className="h-4 w-4" /> : <Coins className="h-4 w-4" />}
                </span>
                <div>
                  <h3 className="font-display text-[14.5px] font-bold text-white">{r.name}</h3>
                  <p className="text-[11.5px] text-slate-400">{r.provider}</p>
                </div>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {r.methods.map((m) => (
                  <Chip key={m} tone="neutral">
                    {m}
                  </Chip>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">{r.note}</p>
              <div className="mt-3 text-[11.5px] text-slate-500">Settlement: {r.settlement}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Checkout */}
      <Modal
        open={checkout !== null}
        onClose={() => setCheckout(null)}
        title={selected ? `Upgrade to ${selected.name}` : "Checkout"}
        subtitle="Static preview — nothing is charged and no payment is created."
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/8">
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-slate-300">{selected.name} · monthly</span>
                <span className="num font-display text-xl font-bold text-white">{naira(selected.priceNgn)}</span>
              </div>
              <div className="num mt-1 text-[12px] text-slate-500">
                ≈ ${(selected.priceNgn / NAIRA_PER_USD).toFixed(2)} at ₦{NAIRA_PER_USD.toLocaleString()}/$
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Pay with</div>
              <div className="grid gap-2 sm:grid-cols-3">
                {RAILS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRail(r.id)}
                    className={cn(
                      "rounded-2xl p-3 text-left transition-all cursor-pointer",
                      rail === r.id ? "bg-brand-soft ring-1 ring-cyan-300/60" : "bg-white/[0.03] ring-1 ring-white/8 hover:bg-white/[0.06]"
                    )}
                  >
                    <div className="text-[13px] font-semibold text-white">{r.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{r.provider}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-ink-950/60 p-4 ring-1 ring-white/8">
              <div className="flex flex-wrap gap-1.5">
                {railInfo.methods.map((m) => (
                  <Chip key={m} tone="cyan">
                    {m}
                  </Chip>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">{railInfo.note}</p>
              {rail === "points" && (
                <p className={cn("num mt-2 text-[12.5px]", pointsShort ? "text-rose-300" : "text-amber-200")}>
                  {pointsShort
                    ? `You have ${state.points.toLocaleString()} pts — ${(selected.pointsPrice - state.points).toLocaleString()} short.`
                    : `Costs ${selected.pointsPrice.toLocaleString()} of your ${state.points.toLocaleString()} pts.`}
                </p>
              )}
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={complete} disabled={processing || (rail === "points" && pointsShort)}>
              {processing ? "Verifying…" : `Complete ${rail === "points" ? "with points" : "payment"} (demo)`}
            </Button>
            <p className="text-center text-[11.5px] text-slate-500">
              In production this waits for a signed Korapay webhook or a NOWPayments IPN before the plan flips to active.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
