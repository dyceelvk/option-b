import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Banknote, Coins, Gift, History, Lock, Trophy, Wallet } from "lucide-react";
import { PointsIcon } from "../icons";
import {
  COINS_PER_NAIRA,
  COINS_UNLOCK_BETS,
  PAYOUT_BANKS,
  PAYOUT_HISTORY,
  PAYOUT_THRESHOLD_POINTS,
  POINT_RULES,
  POINTS_PER_WIN,
  REWARD_ACCOUNT,
  coinsToNaira,
  rankFor,
  type PointAction,
} from "../../data/rewards";
import { LIMITS } from "../../data/plans";
import { Button, Chip, SectionHeader } from "../ui";
import { useApp } from "../../store/app-store";
import { cn, naira } from "../../lib/format";

const ACTION_ORDER: PointAction[] = [
  "daily_open",
  "pick_made",
  "match_saved",
  "slip_shared",
  "ai_analysis",
  "watch_match",
  "chat_message",
  "community_reaction",
  "profile_complete",
];

export function RewardsScreen() {
  const { state, award, bonus, toast, navigate } = useApp();
  const [claimCode, setClaimCode] = useState("");
  const [bank, setBank] = useState(PAYOUT_BANKS[0]);
  const [payoutAmount, setPayoutAmount] = useState(2000);
  const rank = rankFor(state.points);
  const multiplier = LIMITS[state.plan].pointsMultiplier;
  const todayEarned = state.ledger.filter((l) => l.at === "Just now" || l.at.startsWith("Today")).reduce((sum, l) => sum + l.points, 0);
  const threshold = LIMITS[state.plan].payoutFromPoints;
  const canPayout = state.points >= Math.max(threshold, payoutAmount);
  const betsProgress = Math.min(1, REWARD_ACCOUNT.betsPlayed / COINS_UNLOCK_BETS);

  const claim = () => {
    const code = claimCode.trim().toUpperCase();
    if (code.length < 4) {
      toast("Enter a winning code", "Any 4+ characters will do in this preview", "warn");
      return;
    }
    setClaimCode("");
    bonus(POINTS_PER_WIN, `Winning code ${code} claimed`);
    toast("Code verified (demo)", "Static preview — no code was checked", "success");
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl panel p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-20 -right-10 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="gold">
                <Trophy className="h-3 w-3" />
                {rank.rankLabel}
              </Chip>
              <Chip tone="cyan">{multiplier}× multiplier</Chip>
              <Chip tone="neutral">Loyalty, not money</Chip>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="num font-display text-5xl font-bold tracking-tight text-white sm:text-6xl">
                {state.points.toLocaleString()}
              </span>
              <span className="font-display text-lg font-bold text-amber-300">pts</span>
            </div>
            <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-slate-300">
              Points come from things you actually do in the app. They have no cash value, cannot be staked, and convert to
              naira only through a payout request.
            </p>
            <div className="mt-5 max-w-md">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-slate-400">
                  {rank.nextRank ? `Next: ${rank.nextRank.label}` : "Top rank"}
                </span>
                <span className="num font-semibold text-amber-200">
                  {rank.nextRank ? `${rank.nextRank.remaining.toLocaleString()} to go` : "Legend"}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round(rank.progress * 100)}%` }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
            {[
              { label: "Lifetime earned", value: state.lifetime.toLocaleString(), hint: "points, all time" },
              { label: "Earned today", value: `+${todayEarned}`, hint: "across actions" },
              { label: "Win rate", value: `${Math.round((REWARD_ACCOUNT.betsWon / REWARD_ACCOUNT.betsPlayed) * 100)}%`, hint: `${REWARD_ACCOUNT.betsWon} of ${REWARD_ACCOUNT.betsPlayed} codes` },
              { label: "Payout from", value: naira(threshold), hint: `${state.plan} plan` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/[0.03] p-3.5 ring-1 ring-white/8">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{s.label}</div>
                <div className="num mt-1 font-display text-xl font-bold text-white">{s.value}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">{s.hint}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Earn table */}
        <div className="space-y-4 xl:col-span-7">
          <div className="rounded-3xl panel p-5">
            <SectionHeader
              title="Earn points"
              subtitle="The server decides the amount; the app only names the action. Tap to simulate one."
              action={<Chip tone="gold">{multiplier}× active</Chip>}
            />
            <div className="mt-4 divide-y divide-white/6">
              {ACTION_ORDER.map((action) => {
                const rule = POINT_RULES[action];
                const used = state.today[action] ?? 0;
                const capped = used >= rule.dailyCap;
                const amount = rule.points * multiplier;
                return (
                  <div key={action} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300 ring-1 ring-amber-300/20">
                      <PointsIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-white">{rule.label}</span>
                        <span className="num text-[11px] text-slate-500">
                          {used}/{rule.dailyCap} today
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[12px] text-slate-400">{rule.hint}</div>
                      <div className="mt-1.5 h-1 w-32 overflow-hidden rounded-full bg-white/8">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.min(100, (used / rule.dailyCap) * 100)}%` }} />
                      </div>
                    </div>
                    <span className="num shrink-0 font-display text-[15px] font-bold text-amber-200">+{amount}</span>
                    <Button variant={capped ? "ghost" : "soft"} size="sm" disabled={capped} onClick={() => award(action)}>
                      {capped ? "Capped" : "Simulate"}
                    </Button>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-slate-500">
              Actions are idempotent per day where that makes sense and rate-limited where they can repeat, so the economy
              cannot be farmed by tapping the same button.
            </p>
          </div>

          {/* Ledger */}
          <div className="rounded-3xl panel p-5">
            <SectionHeader title="Activity" subtitle="Every point that moved, newest first" action={<History className="h-4 w-4 text-slate-500" />} />
            <div className="mt-4 divide-y divide-white/5">
              {state.ledger.slice(0, 10).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-slate-200">{entry.note}</div>
                    <div className="text-[11px] text-slate-500">{entry.at}</div>
                  </div>
                  <span className="num shrink-0 font-mono text-[13px] font-bold text-amber-200">+{entry.points}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coins + payout */}
        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-3xl panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/12 text-amber-300 ring-1 ring-amber-300/25">
                  <Coins className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-[15px] font-bold text-white">Signup coins</h3>
                  <p className="text-[11.5px] text-slate-400">Locked until the play requirement is met</p>
                </div>
              </div>
              <Chip tone={REWARD_ACCOUNT.coinsUnlocked ? "emerald" : "amber"}>
                <Lock className="h-3 w-3" />
                Locked
              </Chip>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="num font-display text-3xl font-bold text-white">{REWARD_ACCOUNT.coins.toLocaleString()}</span>
              <span className="text-[12.5px] text-slate-400">coins ≈ {naira(coinsToNaira(REWARD_ACCOUNT.coins))}</span>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-slate-400">Codes played</span>
                <span className="num font-semibold text-white">
                  {REWARD_ACCOUNT.betsPlayed} / {COINS_UNLOCK_BETS}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/8">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500" style={{ width: `${betsProgress * 100}%` }} />
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
                {COINS_PER_NAIRA} coins = ₦1 at the launch rate. Coins are the signup wallet; points are what you can see
                working from the first minute.
              </p>
            </div>
          </div>

          <div className="rounded-3xl panel p-5">
            <SectionHeader title="Claim a winning code" subtitle={`Verified codes pay ${POINTS_PER_WIN} points`} action={<Gift className="h-4 w-4 text-slate-500" />} />
            <div className="mt-3 flex gap-2">
              <input
                value={claimCode}
                onChange={(e) => setClaimCode(e.target.value)}
                placeholder="Enter booking code…"
                className="h-11 flex-1 rounded-xl bg-ink-950/70 px-3.5 font-mono text-[13.5px] uppercase tracking-wider text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-500 ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
              />
              <Button variant="primary" onClick={claim}>
                Verify
              </Button>
            </div>
          </div>

          <div className="rounded-3xl panel p-5">
            <SectionHeader
              title="Payout"
              subtitle={`1 point = ₦1 · from ${naira(Math.max(threshold, PAYOUT_THRESHOLD_POINTS))}`}
              action={<Wallet className="h-4 w-4 text-slate-500" />}
            />
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="bank" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  Bank
                </label>
                <select
                  id="bank"
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl bg-ink-950/70 px-3 text-[13.5px] text-white ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
                >
                  {PAYOUT_BANKS.map((b) => (
                    <option key={b} value={b} className="bg-ink-900">
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="amount" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  Amount (points)
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-ink-950/70 px-3 ring-1 ring-white/10 focus-within:ring-cyan-300/50">
                  <Banknote className="h-4 w-4 text-slate-500" />
                  <input
                    id="amount"
                    type="number"
                    min={0}
                    step={500}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(Number(e.target.value))}
                    className="num h-11 w-full bg-transparent font-mono text-[14px] font-bold text-white focus:outline-none"
                  />
                  <span className="num shrink-0 text-[12px] text-slate-400">= {naira(payoutAmount)}</span>
                </div>
              </div>
              <Button
                variant="primary"
                className="w-full"
                disabled={!canPayout}
                onClick={() => toast("Payout requested (demo)", `${naira(payoutAmount)} to ${bank}`, "success")}
              >
                {canPayout ? `Request ${naira(payoutAmount)}` : `Need ${naira(Math.max(threshold, payoutAmount) - state.points)} more`}
              </Button>
            </div>

            <div className="mt-4 divide-y divide-white/5 border-t border-white/6 pt-2">
              {PAYOUT_HISTORY.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 text-[12.5px]">
                  <span className="text-slate-300">
                    {p.bank} · <span className="text-slate-500">{p.at}</span>
                  </span>
                  <span className="num flex items-center gap-2 font-semibold text-white">
                    {naira(p.amount)}
                    <Chip tone="emerald">{p.status}</Chip>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("premium")}
            className={cn(
              "flex w-full items-center justify-between rounded-3xl bg-brand-soft p-5 text-left ring-1 ring-cyan-300/20 transition-colors hover:ring-cyan-300/40 cursor-pointer"
            )}
          >
            <div>
              <div className="font-display text-[15px] font-bold text-white">Earn faster with Premium</div>
              <div className="mt-0.5 text-[12.5px] text-slate-300">2× points on every action, and payouts from ₦1,000.</div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-cyan-300" />
          </button>
        </div>
      </div>
    </div>
  );
}
