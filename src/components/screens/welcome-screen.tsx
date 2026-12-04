import { ArrowRight, Layers, Ticket, Trophy } from "lucide-react";
import { AiOrb } from "../icons";
import { motion } from "framer-motion";
import { Logo, STADIUM_BG } from "../brand";
import { Button, Chip } from "../ui";
import { useApp } from "../../store/app-store";

const FEATURES = [
  {
    icon: AiOrb,
    title: "AI match analysis",
    body: "Every priced market, de-vigged. Probabilities, expected goals and a plain-language brief for each fixture.",
  },
  {
    icon: Ticket,
    title: "Real booking codes",
    body: "The engine builds the slip; one tap hands you a code you can load in the bookmaker's app.",
  },
  {
    icon: Trophy,
    title: "A points economy",
    body: "Earn for the things you actually do. Loyalty, not money — no staking, no cash value.",
  },
];

export function WelcomeScreen() {
  const { navigate } = useApp();
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink-950">
      <img src={STADIUM_BG} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/85 to-ink-950" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/16 blur-3xl" />
      <div className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-violet-600/18 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center"
        >
          <Logo size={92} className="animate-float-slow" />
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">Scraypr</h1>
          <p className="mt-3 font-display text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300 sm:text-base">
            Predict · Win · Enjoy
          </p>
          <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-slate-300 sm:text-[15.5px]">
            AI football analysis, slip codes and a points economy — redesigned as a modern, fully static interface. Every
            screen is interactive; every number comes from the match model.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate("explore")} className="px-7">
              Enter Scraypr
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate("uikit")}>
              <Layers className="h-4 w-4 text-cyan-300" />
              Explore the UI kit
            </Button>
          </div>
          <div className="mt-4">
            <Chip tone="neutral">Static UI preview · mock data · nothing is charged</Chip>
          </div>
        </motion.div>

        <div className="mt-12 grid gap-3.5 sm:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
                className="rounded-3xl panel p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-3.5 font-display text-[15.5px] font-bold text-white">{f.title}</h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">{f.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
