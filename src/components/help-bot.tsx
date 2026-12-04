import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Send, X } from "lucide-react";
import { RobotIcon } from "./icons";
import { Button, Chip } from "./ui";
import { useApp } from "../store/app-store";
import type { ScreenId } from "../types";

interface Topic {
  id: string;
  q: string;
  keywords: string[];
  a: string;
  action?: { label: string; screen: ScreenId };
}

const TOPICS: Topic[] = [
  {
    id: "codes",
    q: "How do booking codes work?",
    keywords: ["code", "booking", "sportybet", "mint", "load"],
    a: "The engine picks legs, prices them, and hands you a booking code you can load in the bookmaker's app. In this static preview the code is a generated placeholder, so it will not load anywhere real.",
    action: { label: "Open the slip", screen: "slip" },
  },
  {
    id: "points",
    q: "What are points?",
    keywords: ["point", "pts", "earn", "reward", "coin", "payout", "rank"],
    a: "Points are loyalty, not money. You earn them for things you actually do — opening the app, making a pick, saving a match, sharing a slip. They have no cash value and cannot be staked. Payouts are a request, reviewed server-side.",
    action: { label: "See rewards", screen: "rewards" },
  },
  {
    id: "confidence",
    q: "How is confidence calculated?",
    keywords: ["confidence", "probab", "model", "de-vig", "devig", "edge", "xg", "calculate", "how does the engine", "ai"],
    a: "Every price embeds the bookmaker's margin. The engine removes it, cross-checks markets that describe the same event, and raises confidence where they agree. It never invents a probability — if the feed has no price, there is no number.",
    action: { label: "See today's board", screen: "picks" },
  },
  {
    id: "premium",
    q: "What does Premium unlock?",
    keywords: ["premium", "elite", "plan", "upgrade", "subscribe", "price", "pay", "crypto", "card"],
    a: "Premium unlocks Value and Moonshot codes, the Value Engine, lineup alerts and 2× points. Elite adds the custom builder, 60-minute early access and CSV export. In this preview you can walk the checkout without being charged.",
    action: { label: "Compare plans", screen: "premium" },
  },
  {
    id: "slip",
    q: "How do I add a match to my slip?",
    keywords: ["slip", "add", "leg", "accumul", "stake", "odds", "remove"],
    a: "Tap any price on a fixture — 1, X, 2, Over 2.5 or BTTS. One selection per match keeps the accumulator honest. Change the stake on the slip and the return updates live.",
    action: { label: "Browse fixtures", screen: "fixtures" },
  },
  {
    id: "explore",
    q: "How do I browse all clubs?",
    keywords: ["explore", "browse", "search", "club", "league", "country", "directory", "find", "stadium"],
    a: "Explore is the first tab and it is never gated. Search any club, league, country or stadium, filter by country, and scroll — the directory loads every club the data knows about.",
    action: { label: "Open Explore", screen: "explore" },
  },
  {
    id: "install",
    q: "How do I install the app?",
    keywords: ["install", "apk", "android", "ios", "iphone", "download", "app"],
    a: "On Android, use the download link on the Account screen — it always points at the current signed APK. On iOS, use Share → Add to Home Screen.",
    action: { label: "Account", screen: "account" },
  },
  {
    id: "money",
    q: "Is real money involved?",
    keywords: ["money", "real", "safe", "scam", "charge", "static", "preview", "demo"],
    a: "No. This build is a static UI preview: there is no server, no payment and no real booking code. Nothing you tap here costs anything.",
  },
  {
    id: "broken",
    q: "Something looks broken",
    keywords: ["broken", "bug", "wrong", "error", "stuck", "reset", "clear", "not working"],
    a: "Try Reset demo on the Account screen — it clears the saved balance, slip and plan in this browser. If a crest is missing it falls back to a monogram; that is expected for clubs outside the bundled set.",
    action: { label: "Account", screen: "account" },
  },
];

interface Msg {
  id: string;
  from: "bot" | "you";
  text: string;
  action?: Topic["action"];
}

const GREETING: Msg = {
  id: "greet",
  from: "bot",
  text: "Hi, I'm the help robot. Ask me anything about codes, points, the model or the app — or pick a topic below.",
};

const norm = (s: string) => s.toLowerCase();

function answerFor(question: string): Msg {
  const q = norm(question);
  const topic =
    TOPICS.find((t) => t.keywords.some((k) => q.includes(k))) ??
    (q.includes("how") || q.includes("what") || q.includes("can i") ? TOPICS[0] : null);
  if (!topic) {
    return {
      id: `b-${Date.now()}`,
      from: "bot",
      text: "I don't have an answer for that yet. Try one of the topics below — or ask the analyst in Chat about a specific match.",
      action: { label: "Open chat", screen: "chat" },
    };
  }
  return { id: `b-${Date.now()}`, from: "bot", text: topic.a, action: topic.action };
}

export function HelpBot() {
  const { navigate } = useApp();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("scraypr:help", onOpen);
    return () => window.removeEventListener("scraypr:help", onOpen);
  }, []);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, typing]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || typing) return;
    setMessages((prev) => [...prev, { id: `y-${Date.now()}`, from: "you", text }]);
    setDraft("");
    setTyping(true);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, answerFor(text)]);
      setTyping(false);
    }, 520);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open help robot"
        className="fixed right-4 bottom-20 z-40 flex h-13 w-13 items-center justify-center rounded-2xl bg-ink-800/95 text-cyan-200 shadow-[0_14px_34px_-10px_rgba(34,211,238,0.55)] ring-1 ring-cyan-300/40 backdrop-blur-xl transition-transform hover:-translate-y-0.5 lg:right-6 lg:bottom-6 cursor-pointer"
      >
        {open ? <X className="h-5 w-5" /> : <RobotIcon size={28} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-36 z-40 flex h-[min(32rem,70dvh)] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl panel-raised lg:right-6 lg:bottom-22"
          >
            <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/30">
                <RobotIcon size={24} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[14px] font-bold text-white">Help robot</div>
                <div className="text-[11.5px] text-slate-400">Instant answers · no waiting</div>
              </div>
              <Chip tone="cyan">Bot</Chip>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.map((m) => (
                <div key={m.id} className={m.from === "you" ? "flex justify-end" : "flex gap-2.5"}>
                  {m.from === "bot" && (
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-ink-800 text-cyan-200 ring-1 ring-white/8">
                      <RobotIcon size={17} />
                    </span>
                  )}
                  <div className="max-w-[85%]">
                    <div
                      className={
                        m.from === "you"
                          ? "rounded-2xl rounded-tr-md bg-brand px-3.5 py-2 text-[13px] text-white"
                          : "rounded-2xl rounded-tl-md bg-white/[0.05] px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-200 ring-1 ring-white/6"
                      }
                    >
                      {m.text}
                    </div>
                    {m.action && (
                      <Button
                        variant="soft"
                        size="sm"
                        className="mt-1.5"
                        onClick={() => {
                          navigate(m.action!.screen);
                          setOpen(false);
                        }}
                      >
                        {m.action.label}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-2 text-[12px] text-slate-400">
                  <RobotIcon size={16} />
                  typing…
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-white/8 p-3">
              <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
                {TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => ask(t.q)}
                    className="shrink-0 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11.5px] font-medium text-slate-300 ring-1 ring-white/8 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  >
                    {t.q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(draft);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask the robot…"
                  className="h-10 flex-1 rounded-xl bg-ink-950/70 px-3 text-[13px] text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md" className="px-3" disabled={!draft.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
