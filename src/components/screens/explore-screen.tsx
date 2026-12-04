import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Compass, Globe, Loader2, MapPin, Search, X } from "lucide-react";
import directoryJson from "../../data/clubs.json";
import { SCRAYPR_LEAGUES, SCRAYPR_MATCHES, type MatchData } from "../../data/scraypr-data";
import { LIVE_MATCHES } from "../../data/board";
import { fixtures } from "../../lib/fixtures";
import { Crest, LeagueMark, Monogram } from "../brand";
import { RadarIcon } from "../icons";
import { Button, Chip, Modal, ProbBar, SectionHeader } from "../ui";
import { FixtureCard, LiveRail } from "../match";
import { useApp } from "../../store/app-store";
import { cn } from "../../lib/format";

interface DirectoryClub {
  id: string;
  name: string;
  badge?: string | null;
  logo?: string | null;
  country: string;
  league: string;
  stadium?: string | null;
  location?: string | null;
  formed?: string | null;
  website?: string | null;
  about?: string | null;
}
interface WorldClub {
  id: string;
  name: string;
  country: string;
  league: string;
  logo?: string | null;
  founded?: string | null;
  stadium?: string | null;
  city?: string | null;
  site?: string | null;
}
interface Club {
  key: string;
  name: string;
  country: string;
  league: string;
  stadium: string;
  crest: string | null;
  founded: string;
  site: string;
  about: string;
  match: MatchData | null;
}

const WORLD_URL = "https://raw.githubusercontent.com/dyceelvk/scraypr/main/public/data/world-clubs.json";
const PAGE = 60;

const norm = (s?: string | null) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const BOARD_ALIASES: Record<string, string> = {
  "Man United": "Manchester United",
  "Man City": "Manchester City",
  Bayern: "Bayern Munich",
  Dortmund: "Borussia Dortmund",
  PSG: "Paris Saint Germain",
  Tottenham: "Tottenham Hotspur",
};

const https = (url?: string | null) => (url ? url.replace(/^http:\/\/commons\.wikimedia\.org/, "https://commons.wikimedia.org") : null);

const BOARD_COUNTRY: Record<string, string[]> = {
  "Man United": ["England", "United Kingdom"],
  Arsenal: ["England", "United Kingdom"],
  Chelsea: ["England", "United Kingdom"],
  Liverpool: ["England", "United Kingdom"],
  "Man City": ["England", "United Kingdom"],
  Tottenham: ["England", "United Kingdom"],
  Bayern: ["Germany"],
  Dortmund: ["Germany"],
  "Real Madrid": ["Spain"],
  Barcelona: ["Spain"],
  "Inter Milan": ["Italy"],
  "AC Milan": ["Italy"],
  Juventus: ["Italy"],
  PSG: ["France"],
};

/** A board fixture only attaches to a directory club with the same name in the right country. */
function boardMatchFor(name: string, country: string): MatchData | null {
  const allowed = BOARD_COUNTRY[name];
  if (!allowed || !allowed.includes(country)) return null;
  const target = norm(BOARD_ALIASES[name] ?? name);
  for (const m of SCRAYPR_MATCHES) {
    if (norm(m.homeTeam) === target || norm(m.awayTeam) === target) return m;
    if (norm(m.homeTeam).includes(target) || norm(m.awayTeam).includes(target)) return m;
  }
  return null;
}

const RICH = new Map<string, DirectoryClub>();
for (const c of directoryJson as DirectoryClub[]) RICH.set(norm(c.name), c);

function fromDirectory(c: DirectoryClub): Club {
  return {
    key: `d-${c.id}`,
    name: c.name ?? "Unnamed club",
    country: c.country ?? "Unknown",
    league: c.league ?? "Unlisted league",
    stadium: c.stadium ?? c.location ?? "",
    crest: https(c.badge ?? c.logo),
    founded: c.formed ?? "",
    site: c.website ?? "",
    about: c.about ?? "",
    match: boardMatchFor(c.name, c.country),
  };
}

function fromWorld(c: WorldClub): Club {
  const rich = RICH.get(norm(c.name));
  return {
    key: `w-${c.id}`,
    name: c.name ?? "Unnamed club",
    country: c.country ?? "Unknown",
    league: c.league ?? rich?.league ?? "Unlisted league",
    stadium: c.stadium ?? rich?.stadium ?? c.city ?? "",
    crest: https(c.logo ?? rich?.badge ?? rich?.logo),
    founded: c.founded ?? rich?.formed ?? "",
    site: c.site ?? rich?.website ?? "",
    about: rich?.about ?? "",
    match: boardMatchFor(c.name, c.country),
  };
}

function ClubCrest({ club, size = 44 }: { club: Club; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (!club.crest || failed) return <Monogram text={club.name} size={size} />;
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/8"
      style={{ width: size, height: size }}
    >
      <img
        src={club.crest}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-[78%] w-[78%] object-contain"
      />
    </span>
  );
}

export function ExploreScreen() {
  const { openMatch, navigate, setLeagueFilter } = useApp();
  const [world, setWorld] = useState<WorldClub[] | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "bundled">("loading");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [visible, setVisible] = useState(PAGE);
  const [selected, setSelected] = useState<Club | null>(null);
  const [followed, setFollowed] = useState<string[]>([]);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(WORLD_URL, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((data: WorldClub[]) => {
        setWorld(Array.isArray(data) ? data : []);
        setStatus("live");
      })
      .catch(() => setStatus("bundled"));
    return () => ctrl.abort();
  }, []);

  const all = useMemo<Club[]>(() => {
    if (world && world.length) return world.map(fromWorld);
    return (directoryJson as DirectoryClub[]).map(fromDirectory);
  }, [world]);

  const countries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of all) counts.set(c.country, (counts.get(c.country) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [all]);

  const leaguesCount = useMemo(() => new Set(all.map((c) => c.league)).size, [all]);

  const filtered = useMemo(() => {
    const q = norm(query);
    const list = all.filter((c) => {
      if (country !== "all" && c.country !== country) return false;
      if (!q) return true;
      return norm(c.name).includes(q) || norm(c.league).includes(q) || norm(c.country).includes(q) || norm(c.stadium).includes(q);
    });
    return list.sort((a, b) => Number(Boolean(b.match)) - Number(Boolean(a.match)) || (a.name ?? "").localeCompare(b.name ?? ""));
  }, [all, country, query]);

  useEffect(() => setVisible(PAGE), [query, country, status]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible((v) => Math.min(filtered.length, v + PAGE));
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length]);

  const shown = filtered.slice(0, visible);
  const trending = useMemo(() => [...fixtures()].sort((a, b) => b.confidencePercent - a.confidencePercent).slice(0, 2), []);
  const toggleFollow = (key: string) => setFollowed((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  return (
    <div className="space-y-7 pb-24 lg:pb-10">
      {/* Search hero */}
      <section className="relative overflow-hidden rounded-3xl panel p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-violet-600/12 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="cyan">
              <Compass className="h-3 w-3" />
              Explore
            </Chip>
            {status === "live" && (
              <Chip tone="emerald">
                <RadarIcon className="h-3.5 w-3.5" />
                {all.length.toLocaleString()} clubs · {countries.length} countries · {leaguesCount.toLocaleString()} leagues
              </Chip>
            )}
            {status === "loading" && (
              <Chip tone="neutral">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading the world directory…
              </Chip>
            )}
            {status === "bundled" && (
              <Chip tone="amber">
                <Globe className="h-3 w-3" />
                Offline — bundled directory · {all.length} clubs
              </Chip>
            )}
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Explore the whole football world. Nothing is gated.
          </h2>
          <p className="mt-2 max-w-2xl text-[13.5px] text-slate-400">
            Search every club, league and ground the directory knows about, then jump straight to the fixtures the engine
            prices. Browsing is never limited by plan, points or region.
          </p>
          <div className="mt-4 flex max-w-2xl items-center gap-2 rounded-2xl bg-ink-950/70 px-3.5 ring-1 ring-white/10 focus-within:ring-cyan-300/50">
            <Search className="h-4 w-4 text-cyan-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any club, league, country or stadium…"
              className="h-12 w-full bg-transparent text-[14.5px] text-white placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-slate-500 hover:text-white cursor-pointer" aria-label="Clear">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setCountry("all")}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 transition-colors cursor-pointer",
                country === "all" ? "bg-brand text-white ring-transparent" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
              )}
            >
              All countries
            </button>
            {countries.slice(0, 40).map(([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => setCountry(country === name ? "all" : name)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 transition-colors cursor-pointer",
                  country === name ? "bg-brand-soft text-white ring-cyan-300/50" : "bg-white/[0.03] text-slate-300 ring-white/8 hover:text-white"
                )}
              >
                {name} <span className="num text-slate-500">{count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="space-y-4">
        <SectionHeader
          title={country === "all" ? "Club directory" : `Clubs in ${country}`}
          subtitle={filtered.length === all.length ? "Every club the directory knows about" : `${filtered.length.toLocaleString()} of ${all.length.toLocaleString()} clubs match`}
          action={<Chip tone="neutral">{shown.length.toLocaleString()} shown</Chip>}
        />
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/12 px-6 py-10 text-center text-[13px] text-slate-400">
            No clubs match “{query}”. Try a different spelling, or clear the country filter.
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {shown.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelected(c)}
                className="group flex w-full min-w-0 items-center gap-3.5 rounded-2xl panel p-3.5 text-left transition-colors hover:border-cyan-300/30 cursor-pointer"
              >
                <ClubCrest club={c} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-[14px] font-bold text-white">{c.name}</span>
                    {c.match && <Chip tone="cyan">On board</Chip>}
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-slate-400">{c.league}</div>
                  <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[11px] text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {c.country}
                      {c.stadium ? ` · ${c.stadium}` : ""}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition-colors group-hover:text-cyan-300" />
              </button>
            ))}
          </div>
        )}
        <div ref={sentinel} className="flex items-center justify-center py-4 text-[12px] text-slate-500">
          {shown.length < filtered.length ? (
            <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="rounded-full bg-white/[0.04] px-4 py-2 font-semibold text-slate-300 ring-1 ring-white/8 hover:text-white cursor-pointer">
              Load more · {shown.length.toLocaleString()} of {filtered.length.toLocaleString()}
            </button>
          ) : (
            filtered.length > 0 && <span>End of results · {filtered.length.toLocaleString()} clubs</span>
          )}
        </div>
      </section>

      {/* Model leagues */}
      <section className="space-y-4">
        <SectionHeader title="Leagues the engine prices" subtitle="Tap one to filter the fixtures" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SCRAYPR_LEAGUES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setLeagueFilter(l.id);
                navigate("fixtures");
              }}
              className="group flex items-center gap-3 rounded-2xl panel p-4 text-left transition-colors hover:border-cyan-300/30 cursor-pointer"
            >
              <LeagueMark leagueId={l.id} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-[14.5px] font-bold text-white">{l.name}</div>
                <div className="truncate text-[11.5px] text-slate-400">{l.country}</div>
              </div>
              <Chip tone="emerald">{l.modelAccuracyLabel.replace(" Weekly Hit Rate", "")} hit</Chip>
            </button>
          ))}
        </div>
      </section>

      {/* Trending + live */}
      <section className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <SectionHeader title="Trending fixtures" subtitle="Highest model confidence right now" />
          <div className="grid gap-4 md:grid-cols-2">
            {trending.map((m) => (
              <FixtureCard key={m.id} match={m} />
            ))}
          </div>
        </div>
        <div className="space-y-4 xl:col-span-4">
          <SectionHeader
            title="Live now"
            subtitle="In-play scores and xG"
            action={
              <Chip tone="rose">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse-dot" />
                Live
              </Chip>
            }
          />
          <div className="rounded-3xl panel p-4">
            <LiveRail matches={LIVE_MATCHES} />
          </div>
        </div>
      </section>

      {/* Club drawer */}
      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={selected ? `${selected.league} · ${selected.country}` : undefined}
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <ClubCrest club={selected} size={72} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {selected.founded && <Chip tone="neutral">Est. {selected.founded}</Chip>}
                  {selected.stadium && <Chip tone="neutral">{selected.stadium}</Chip>}
                  {followed.includes(selected.key) && <Chip tone="gold">Following</Chip>}
                </div>
                {selected.site && (
                  <a
                    href={selected.site.startsWith("http") ? selected.site : `https://${selected.site}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    {selected.site.replace(/^https?:\/\//, "")}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            {selected.about && <p className="text-[13px] leading-relaxed text-slate-300">{selected.about}</p>}

            {selected.match ? (
              <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crest code={selected.match.homeCode} name={selected.match.homeShort} size={34} />
                    <span className="font-display text-[14px] font-bold text-white">
                      {selected.match.homeShort} v {selected.match.awayShort}
                    </span>
                    <Crest code={selected.match.awayCode} name={selected.match.awayShort} size={34} />
                  </div>
                  <Chip tone="cyan">{selected.match.confidencePercent}% conf.</Chip>
                </div>
                <div className="mt-3">
                  <ProbBar
                    home={selected.match.homeWinProb}
                    draw={selected.match.drawProb}
                    away={selected.match.awayWinProb}
                    homeLabel={selected.match.homeShort}
                    awayLabel={selected.match.awayShort}
                  />
                </div>
                <p className="mt-3 text-[12.5px] text-slate-400">{selected.match.recommendedPick}</p>
                <Button
                  variant="primary"
                  className="mt-3 w-full"
                  onClick={() => {
                    const id = selected.match!.id;
                    setSelected(null);
                    openMatch(id);
                  }}
                >
                  Open match analysis
                </Button>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/[0.03] p-4 text-[12.5px] leading-relaxed text-slate-400 ring-1 ring-white/8">
                No priced fixture for this club today. The engine only models matches the feed prices — follow the club to
                keep it on your radar.
              </div>
            )}

            <Button variant="secondary" className="w-full" onClick={() => toggleFollow(selected.key)}>
              {followed.includes(selected.key) ? "Unfollow" : "Follow club"}
            </Button>
          </div>
        )}
      </Modal>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center gap-2 text-[11.5px] text-slate-500"
      >
        <Globe className="h-3.5 w-3.5" />
        Directory data: Wikidata (CC0) · crests via Wikimedia Commons
      </motion.div>
    </div>
  );
}
