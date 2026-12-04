import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, Search, Ticket } from "lucide-react";
import { PointsIcon } from "../icons";
import { SCRAYPR_MATCHES } from "../../data/scraypr-data";
import { AI_CODES } from "../../data/board";
import { useApp } from "../../store/app-store";
import { Crest } from "../brand";
import { cn } from "../../lib/format";
import type { ScreenId } from "../../types";

interface Item {
  id: string;
  group: "Screens" | "Matches" | "Actions";
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  run: () => void;
}

const SCREENS: { id: ScreenId; label: string; hint: string }[] = [
  { id: "explore", label: "Explore", hint: "Browse every club and league" },
  { id: "picks", label: "AI Picks", hint: "Today's codes" },
  { id: "fixtures", label: "Fixtures", hint: "All priced matches" },
  { id: "slip", label: "Booking slip", hint: "Build and mint" },
  { id: "chat", label: "Chat", hint: "AI analyst + rooms" },
  { id: "rewards", label: "Rewards", hint: "Points and payouts" },
  { id: "premium", label: "Premium", hint: "Plans and rails" },
  { id: "account", label: "Account", hint: "Profile and settings" },
  { id: "uikit", label: "UI kit", hint: "Design system" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { navigate, openMatch, addCodeToSlip, toast } = useApp();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(() => {
    const screens: Item[] = SCREENS.map((s) => ({
      id: `screen-${s.id}`,
      group: "Screens",
      label: s.label,
      hint: s.hint,
      run: () => navigate(s.id),
    }));
    const matches: Item[] = SCRAYPR_MATCHES.map((m) => ({
      id: `match-${m.id}`,
      group: "Matches",
      label: `${m.homeShort} v ${m.awayShort}`,
      hint: `${m.leagueName} · ${m.kickoff}`,
      icon: <Crest code={m.homeCode} size={22} />,
      run: () => openMatch(m.id),
    }));
    const actions: Item[] = [
      ...AI_CODES.map((c) => ({
        id: `action-${c.id}`,
        group: "Actions" as const,
        label: `Load ${c.title} into slip`,
        hint: `${c.legs.length} legs · ${c.combinedOdds.toFixed(2)}×`,
        icon: <Ticket className="h-4 w-4 text-cyan-300" />,
        run: () => {
          addCodeToSlip(c);
          navigate("slip");
        },
      })),
      {
        id: "action-save",
        group: "Actions",
        label: "Save today's board",
        hint: "Bookmark the picks",
        icon: <PointsIcon className="h-4 w-4 text-amber-300" />,
        run: () => toast("Board saved", "Static preview — bookmarks live in memory", "success"),
      },
    ];
    return [...screens, ...matches, ...actions];
  }, [addCodeToSlip, navigate, openMatch, toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || (i.hint?.toLowerCase().includes(q) ?? false) || i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setIndex((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filtered[index];
        if (item) {
          item.run();
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, index, onClose]);

  const groups = ["Screens", "Matches", "Actions"] as const;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-950/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl panel-raised"
          >
            <div className="flex items-center gap-3 border-b border-white/8 px-4">
              <Search className="h-4 w-4 text-cyan-300" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a screen, match or action…"
                className="h-12 w-full bg-transparent text-[14px] text-white placeholder:text-slate-500 focus:outline-none"
              />
              <kbd className="rounded-md bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-white/8">esc</kbd>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center text-[13px] text-slate-400">No matches for “{query}”.</div>
              ) : (
                groups.map((group) => {
                  const rows = filtered.filter((i) => i.group === group);
                  if (rows.length === 0) return null;
                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <div className="px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">{group}</div>
                      {rows.map((item) => {
                        const active = filtered[index]?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setIndex(filtered.findIndex((f) => f.id === item.id))}
                            onClick={() => {
                              item.run();
                              onClose();
                            }}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer",
                              active ? "bg-white/8 text-white" : "text-slate-300 hover:bg-white/4"
                            )}
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/6 text-slate-300">
                              {item.icon ?? <ArrowRight className="h-3.5 w-3.5" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13.5px] font-medium">{item.label}</span>
                              {item.hint && <span className="block truncate text-[11.5px] text-slate-500">{item.hint}</span>}
                            </span>
                            {active && <CornerDownLeft className="h-3.5 w-3.5 text-slate-500" />}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
