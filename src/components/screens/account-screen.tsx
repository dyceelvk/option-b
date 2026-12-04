import { useState } from "react";
import { ArrowUpRight, Check, Download, Edit3, LogOut, RotateCcw, Shield, Smartphone, Target } from "lucide-react";
import { Button, Chip, CopyButton, SectionHeader, Toggle } from "../ui";
import { useApp } from "../../store/app-store";
import { LIMITS } from "../../data/plans";
import { rankFor } from "../../data/rewards";
import { cn } from "../../lib/format";

export function AccountScreen() {
  const { state, setPref, updateUser, navigate, openMatch, showWelcome, resetDemo, toast } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.user.name);
  const [handle, setHandle] = useState(state.user.handle);
  const rank = rankFor(state.points);

  const settled = state.predictions.filter((p) => p.status !== "open");
  const wins = settled.filter((p) => p.status === "won").length;
  const winRate = settled.length ? Math.round((wins / settled.length) * 100) : 0;

  const save = () => {
    updateUser({ name: name.trim() || state.user.name, handle: handle.trim().replace(/^@/, "") || state.user.handle });
    setEditing(false);
    toast("Profile updated", "Saved in this browser for the preview", "success");
  };

  return (
    <div className="grid gap-6 pb-24 xl:grid-cols-12 lg:pb-10">
      <div className="space-y-6 xl:col-span-7">
        {/* Profile */}
        <section className="relative overflow-hidden rounded-3xl panel p-5 sm:p-6">
          <div className="pointer-events-none absolute -top-20 -right-10 h-56 w-56 rounded-full bg-cyan-500/12 blur-3xl" />
          <div className="relative flex flex-wrap items-start gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 font-display text-2xl font-bold text-white shadow-[0_14px_34px_-12px_rgba(59,130,246,0.9)]">
              {state.user.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              {editing ? (
                <div className="space-y-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-label="Name"
                    className="h-10 w-full rounded-xl bg-ink-950/70 px-3 text-[14px] text-white ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
                  />
                  <input
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    aria-label="Handle"
                    className="h-10 w-full rounded-xl bg-ink-950/70 px-3 text-[14px] text-white ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" onClick={save}>
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-white">{state.user.name}</h2>
                    <Chip tone="gold">{rank.rankLabel}</Chip>
                    <Chip tone={state.plan === "starter" ? "neutral" : "emerald"}>
                      {state.plan === "starter" ? "Starter" : state.plan === "premium" ? "Premium" : "Elite"}
                    </Chip>
                  </div>
                  <div className="mt-1 text-[13px] text-slate-400">
                    @{state.user.handle} · {state.user.email}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-ink-950/60 px-3 py-1.5 ring-1 ring-white/8">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">Code</span>
                      <span className="num font-mono text-[13px] font-bold tracking-wider text-white">{state.user.userCode}</span>
                      <CopyButton value={state.user.userCode} label="Copy" className="px-1.5 py-1 ring-0" />
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Predictions", value: state.predictions.length },
              { label: "Win rate", value: `${winRate}%` },
              { label: "Saved", value: state.saved.length },
              { label: "Points", value: state.points.toLocaleString() },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/[0.03] p-3.5 ring-1 ring-white/8">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{s.label}</div>
                <div className="num mt-1 font-display text-xl font-bold text-white">{s.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Predictions */}
        <section className="rounded-3xl panel p-5">
          <SectionHeader
            title="My predictions"
            subtitle="One pick per fixture. Settled after full time."
            action={
              <Button variant="ghost" size="sm" onClick={() => navigate("fixtures")}>
                Make a pick
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <div className="mt-4 space-y-2">
            {state.predictions.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openMatch(p.matchId)}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] p-3.5 text-left ring-1 ring-white/6 transition-colors hover:ring-cyan-300/30 cursor-pointer"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                  <Target className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-semibold text-white">{p.matchTitle}</div>
                  <div className="mt-0.5 truncate text-[11.5px] text-slate-400">
                    {p.pickedLabel} · {p.predictedScore} · {p.leagueName}
                  </div>
                </div>
                <Chip tone={p.status === "open" ? "cyan" : p.status === "won" ? "emerald" : "rose"}>
                  {p.status === "open" ? "Open" : p.status === "won" ? `Won +${p.points}` : "Lost"}
                </Chip>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-6 xl:col-span-5">
        {/* Preferences */}
        <section className="rounded-3xl panel p-5">
          <SectionHeader title="Preferences" subtitle="Stored locally in this preview" />
          <div className="mt-3 divide-y divide-white/5">
            <Toggle checked={state.prefs.push} onChange={(v) => setPref("push", v)} label="Push notifications" hint="Lineup alerts and settled picks" />
            <Toggle checked={state.prefs.sound} onChange={(v) => setPref("sound", v)} label="Sound alerts" hint="Kick-off and goal pings" />
            <Toggle checked={state.prefs.compact} onChange={(v) => setPref("compact", v)} label="Compact cards" hint="Denser fixture lists" />
            <Toggle checked={state.prefs.quietHours} onChange={(v) => setPref("quietHours", v)} label="Quiet hours" hint="Mute everything 23:00 – 07:00" />
          </div>
        </section>

        {/* Install */}
        <section className="rounded-3xl panel p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-[15px] font-bold text-white">Get the Android app</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">
                One install link that always points at the current signed APK. Shipping a new build is an env change, not a
                redeploy.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => toast("Download started (demo)", "scraypr-releases/scraypr.apk", "success")}
            >
              <Download className="h-4 w-4" />
              Download APK
            </Button>
            <Button variant="secondary" onClick={() => toast("iOS", "Share → Add to Home Screen")}>iOS instructions</Button>
          </div>
        </section>

        {/* Plan + security */}
        <section className="rounded-3xl panel p-5">
          <SectionHeader title="Plan and trust" />
          <div className="mt-3 space-y-3 text-[12.5px] leading-relaxed text-slate-400">
            <div className="flex items-start gap-2.5">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <span>
                Session cookies are signed. A subscription is active only after a verified payment — never from a client
                claim.
              </span>
            </div>
            <div className="rounded-2xl bg-white/[0.03] p-3.5 ring-1 ring-white/8">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white capitalize">{state.plan} plan</span>
                <span className="num text-slate-400">{LIMITS[state.plan].aiRequestsPerDay} AI asks / day</span>
              </div>
              <Button variant="soft" size="sm" className="mt-3 w-full" onClick={() => navigate("premium")}>
                {state.plan === "starter" ? "Upgrade" : "Manage plan"}
              </Button>
            </div>
          </div>
        </section>

        {/* Demo controls */}
        <section className={cn("rounded-3xl border border-dashed border-white/12 p-5")}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Static preview</div>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
            This build has no server. Points, slips, codes and chats live in your browser and reset when you clear storage.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={resetDemo}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset demo
            </Button>
            <Button variant="danger" size="sm" onClick={showWelcome}>
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
