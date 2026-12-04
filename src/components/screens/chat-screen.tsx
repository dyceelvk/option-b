import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Check,
  Hash,
  Loader2,
  Lock,
  Send,
  Ticket,
  Users,
} from "lucide-react";
import { AiOrb, RobotIcon } from "../icons";
import { AI_INITIAL, AI_PROMPTS, INITIAL_COMMUNITY, ROOMS, aiReply, type AiMessage, type ChatStep, type CommunityMessage } from "../../data/chat";
import type { BuiltCode } from "../../data/board";
import { LIMITS } from "../../data/plans";
import { Logo } from "../brand";
import { Button, Chip } from "../ui";
import { BookingCodeBox } from "../match";
import { useApp } from "../../store/app-store";
import { cn, naira, odds as fmtOdds } from "../../lib/format";

/* ───────────────────────────── AI pieces ───────────────────────────── */

const STEP_TONE: Record<ChatStep["kind"], string> = {
  scan: "text-cyan-300 ring-cyan-300/30 bg-cyan-400/10",
  count: "text-blue-200 ring-blue-400/30 bg-blue-500/10",
  shortlist: "text-violet-200 ring-violet-400/30 bg-violet-500/10",
  analysis: "text-amber-200 ring-amber-300/30 bg-amber-400/10",
  code: "text-emerald-200 ring-emerald-400/30 bg-emerald-400/10",
};

function Steps({ steps }: { steps: ChatStep[] }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    const timers = steps.map((_, i) => window.setTimeout(() => setShown(i + 1), 220 + i * 260));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [steps]);
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {steps.slice(0, shown).map((s) => (
        <motion.span
          key={s.kind + s.label}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset", STEP_TONE[s.kind])}
        >
          <Check className="h-3 w-3" />
          {s.label}
          <span className="font-normal opacity-70">· {s.detail}</span>
        </motion.span>
      ))}
    </div>
  );
}

function ChatCodeCard({ code, stake }: { code: BuiltCode; stake: number }) {
  const { state, mint, navigate, addCodeToSlip } = useApp();
  const locked = state.plan === "starter" && code.tier !== "sure";
  const minted = state.minted[code.id];
  const ret = Math.round(stake * code.combinedOdds);
  return (
    <div className="mt-3 overflow-hidden rounded-2xl bg-ink-950/60 ring-1 ring-white/10">
      <div className="flex items-center justify-between border-b border-white/6 px-3.5 py-2.5">
        <span className="font-display text-[13.5px] font-bold text-white">{code.title}</span>
        <span className="num text-[11.5px] text-slate-400">
          {code.combinedOdds.toFixed(2)}× · {code.hitChance.toFixed(0)}% est.
        </span>
      </div>
      <div className="divide-y divide-white/5">
        {code.legs.map((leg) => (
          <div key={leg.id} className="flex items-center justify-between gap-3 px-3.5 py-2 text-[12.5px]">
            <span className="min-w-0 truncate text-slate-200">
              {leg.matchLabel} · <span className="text-cyan-200">{leg.marketLabel}</span>
            </span>
            <span className="num shrink-0 font-mono font-bold text-white">{fmtOdds(leg.odds)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-white/6 px-3.5 py-3">
        <div className="num text-[12px] text-slate-400">
          {naira(stake)} → <span className="font-semibold text-white">{naira(ret)}</span>
        </div>
        {minted ? (
          <div className="mt-2.5">
            <BookingCodeBox code={minted} label="Booking code" />
          </div>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => (locked ? navigate("premium") : mint(code.id))}
            >
              {locked ? <Lock className="h-3.5 w-3.5" /> : <Ticket className="h-3.5 w-3.5" />}
              {locked ? "Premium code" : "Mint booking code"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                addCodeToSlip(code);
                navigate("slip");
              }}
            >
              Open in slip
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function AiBubble({ m, onPrompt }: { m: AiMessage; onPrompt: (p: string) => void }) {
  const { openMatch } = useApp();
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink-800 ring-1 ring-white/8">
        <Logo size={20} />
      </span>
      <div className="min-w-0 max-w-2xl flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold text-white">Scraypr AI</span>
          <span className="text-[11px] text-slate-500">{m.time}</span>
        </div>
        {m.steps && <div className="mt-2"><Steps steps={m.steps} /></div>}
        <div className="rounded-2xl rounded-tl-md bg-white/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-slate-200 ring-1 ring-white/6">
          {m.text}
          {m.fixtures && (
            <div className="mt-3 space-y-1.5">
              {m.fixtures.map((f) => (
                <button
                  key={f.matchId + f.pick}
                  type="button"
                  onClick={() => openMatch(f.matchId)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-ink-950/60 px-3 py-2 text-left ring-1 ring-white/8 transition-colors hover:ring-cyan-300/40 cursor-pointer"
                >
                  <span className="min-w-0 truncate text-[12.5px] font-medium text-white">{f.pick}</span>
                  <span className="num shrink-0 text-[11.5px] text-slate-400">
                    {f.probability}% · {fmtOdds(f.odds)}
                  </span>
                </button>
              ))}
            </div>
          )}
          {m.code && <ChatCodeCard code={m.code} stake={m.stake ?? 1000} />}
        </div>
        {m.followUps && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {m.followUps.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPrompt(p)}
                className="rounded-full bg-white/[0.04] px-3 py-1 text-[11.5px] font-medium text-slate-300 ring-1 ring-white/8 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Screen ───────────────────────────── */

export function ChatScreen() {
  const { state, setChatRoom, award, openMatch } = useApp();
  const [active, setActive] = useState<string>("ai");
  const [mobileThread, setMobileThread] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>(AI_INITIAL);
  const [thinking, setThinking] = useState(false);
  const [community, setCommunity] = useState<CommunityMessage[]>(INITIAL_COMMUNITY);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const room = ROOMS.find((r) => r.id === state.chatRoom) ?? ROOMS[0];
  const roomMessages = community.filter((m) => m.roomId === room.id);
  const quota = LIMITS[state.plan].aiRequestsPerDay;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [aiMessages, community, active, thinking]);

  const sendToAi = (prompt: string) => {
    const text = prompt.trim();
    if (!text || thinking) return;
    const userMsg: AiMessage = { id: `u-${Date.now()}`, role: "user", text, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) };
    setAiMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setThinking(true);
    window.setTimeout(() => {
      setAiMessages((prev) => [...prev, aiReply(text)]);
      setThinking(false);
      award("ai_analysis", "Asked the AI analyst");
    }, 950);
  };

  const sendToRoom = () => {
    const text = draft.trim();
    if (!text) return;
    const msg: CommunityMessage = {
      id: `m-${Date.now()}`,
      roomId: room.id,
      author: state.user.name,
      handle: `@${state.user.handle}`,
      initials: state.user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      accent: "from-cyan-400 to-blue-600",
      role: "you",
      text,
      time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      reactions: [],
    };
    setCommunity((prev) => [...prev, msg]);
    setDraft("");
    award("chat_message", `Posted in ${room.name}`);
  };

  const react = (id: string, emoji: string) => {
    setCommunity((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        const reactions = existing
          ? m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.reacted ? -1 : 1), reacted: !r.reacted } : r))
          : [...m.reactions, { emoji, count: 1, reacted: true }];
        return { ...m, reactions };
      })
    );
    award("community_reaction", "Reacted in chat");
  };

  const select = (id: string) => {
    setActive(id);
    if (id !== "ai") setChatRoom(id);
    setMobileThread(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active === "ai") sendToAi(draft);
    else sendToRoom();
  };

  return (
    <div className="grid gap-4 pb-24 lg:grid-cols-12 lg:pb-6">
      {/* List */}
      <aside className={cn("lg:col-span-4 xl:col-span-3", mobileThread && "hidden lg:block")}>
        <div className="overflow-hidden rounded-3xl panel">
          <div className="border-b border-white/6 p-4">
            <h2 className="font-display text-[15px] font-bold text-white">Conversations</h2>
            <p className="mt-0.5 text-[11.5px] text-slate-400">The analyst, plus the matchday rooms</p>
          </div>
          <div className="divide-y divide-white/5">
            <button
              type="button"
              onClick={() => select("ai")}
              className={cn(
                "flex w-full items-center gap-3 p-3.5 text-left transition-colors cursor-pointer",
                active === "ai" ? "bg-brand-soft" : "hover:bg-white/[0.03]"
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink-800 ring-1 ring-cyan-300/25">
                <Logo size={26} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-semibold text-white">Scraypr AI</span>
                  <Chip tone="cyan">Analyst</Chip>
                </div>
                <p className="mt-0.5 truncate text-[12px] text-slate-400">Ask for codes, counts and breakdowns</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("scraypr:help"))}
              className="flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-cyan-200 ring-1 ring-cyan-300/25">
                <RobotIcon size={24} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-semibold text-white">Help robot</span>
                  <Chip tone="neutral">Bot</Chip>
                </div>
                <p className="mt-0.5 truncate text-[12px] text-slate-400">How codes, points and the app work</p>
              </div>
            </button>

            {ROOMS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => select(r.id)}
                className={cn(
                  "flex w-full items-center gap-3 p-3.5 text-left transition-colors cursor-pointer",
                  active === r.id ? "bg-brand-soft" : "hover:bg-white/[0.03]"
                )}
              >
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white", r.accent)}>
                  <Hash className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold text-white">{r.name}</span>
                    <span className="num shrink-0 text-[11px] text-slate-500">{r.online} online</span>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-slate-400">{r.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Thread */}
      <section className={cn("lg:col-span-8 xl:col-span-9", !mobileThread && "hidden lg:block")}>
        <div className="flex h-[calc(100dvh-13.5rem)] min-h-[30rem] flex-col overflow-hidden rounded-3xl panel lg:h-[calc(100dvh-9.5rem)]">
          {/* header */}
          <div className="flex items-center gap-3 border-b border-white/6 px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileThread(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/6 hover:text-white lg:hidden cursor-pointer"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            {active === "ai" ? (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-800 ring-1 ring-cyan-300/25">
                  <Bot className="h-4 w-4 text-cyan-300" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[14px] font-bold text-white">Scraypr AI</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="truncate text-[11.5px] text-slate-400">Reads the live board · never invents a probability</div>
                </div>
                <Chip tone="cyan">
                  <AiOrb className="h-3 w-3" />
                  {quota} asks / day
                </Chip>
              </>
            ) : (
              <>
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white", room.accent)}>
                  <Hash className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[14px] font-bold text-white">{room.name}</div>
                  <div className="flex items-center gap-2 text-[11.5px] text-slate-400">
                    <Users className="h-3 w-3" />
                    <span className="num">
                      {room.members.toLocaleString()} members · {room.online} online
                    </span>
                  </div>
                </div>
                <Chip tone="neutral">{room.tag}</Chip>
              </>
            )}
          </div>

          {/* messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {active === "ai" ? (
              <>
                {aiMessages.map((m) =>
                  m.role === "ai" ? (
                    <AiBubble key={m.id} m={m} onPrompt={sendToAi} />
                  ) : (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-lg rounded-2xl rounded-tr-md bg-brand px-4 py-2.5 text-[13.5px] text-white shadow-[0_10px_30px_-12px_rgba(59,130,246,0.8)]">
                        {m.text}
                      </div>
                    </div>
                  )
                )}
                <AnimatePresence>
                  {thinking && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-800 ring-1 ring-white/8">
                        <Logo size={20} />
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5 text-[12px] text-slate-400 ring-1 ring-white/6">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                        Reading the board…
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              roomMessages.map((m) => (
                <div key={m.id} className="group flex gap-3">
                  <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-[11px] font-bold text-white", m.accent)}>
                    {m.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-semibold text-white">{m.author}</span>
                      {m.role === "ai" && <Chip tone="cyan">AI</Chip>}
                      {m.role === "mod" && <Chip tone="violet">Mod</Chip>}
                      {m.role === "you" && <Chip tone="emerald">You</Chip>}
                      <span className="text-[11px] text-slate-500">{m.time}</span>
                    </div>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-slate-200">{m.text}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.reactions.map((r) => (
                        <button
                          key={r.emoji}
                          type="button"
                          onClick={() => react(m.id, r.emoji)}
                          className={cn(
                            "num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] ring-1 transition-colors cursor-pointer",
                            r.reacted ? "bg-brand-soft text-cyan-100 ring-cyan-300/40" : "bg-white/[0.03] text-slate-400 ring-white/8 hover:text-white"
                          )}
                        >
                          {r.emoji} {r.count}
                        </button>
                      ))}
                      {["🔥", "👏", "😂"].map((emoji) =>
                        m.reactions.some((r) => r.emoji === emoji) ? null : (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => react(m.id, emoji)}
                            className="inline-flex items-center rounded-full bg-white/[0.02] px-2 py-0.5 text-[11.5px] text-slate-500 opacity-0 ring-1 ring-white/6 transition-opacity hover:opacity-100 focus:opacity-100 group-hover:opacity-100 cursor-pointer"
                          >
                            {emoji}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          {/* composer */}
          <div className="border-t border-white/6 p-3">
            {active === "ai" && (
              <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
                {AI_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendToAi(p)}
                    className="shrink-0 rounded-full bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-slate-300 ring-1 ring-white/8 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="flex items-center gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={active === "ai" ? "Ask Scraypr AI… e.g. 2 sure odds with 4k" : `Message ${room.name}…`}
                className="h-11 flex-1 rounded-2xl bg-ink-950/70 px-4 text-[13.5px] text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:ring-cyan-300/50 focus:outline-none"
              />
              <Button type="submit" variant="primary" size="lg" className="px-4" disabled={!draft.trim()}>
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Static preview — replies are generated locally from the board.</span>
              <button type="button" onClick={() => openMatch(state.selectedMatchId)} className="inline-flex items-center gap-1 text-cyan-300/80 hover:text-cyan-300 cursor-pointer">
                Open match
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
