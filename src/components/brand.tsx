import logoUrl from "../assets/scraypr-logo.svg";
import stadiumUrl from "../assets/stadium.jpg";
import arsenal from "../assets/crests/ARS.png";
import barcelona from "../assets/crests/BAR.png";
import bayern from "../assets/crests/BAY.png";
import dortmund from "../assets/crests/BVB.png";
import chelsea from "../assets/crests/CHE.png";
import inter from "../assets/crests/INT.png";
import juventus from "../assets/crests/JUV.png";
import liverpool from "../assets/crests/LIV.png";
import manCity from "../assets/crests/MCI.png";
import milan from "../assets/crests/MIL.png";
import manUnited from "../assets/crests/MUN.png";
import psg from "../assets/crests/PSG.png";
import tottenham from "../assets/crests/TOT.png";
import realMadrid from "../assets/crests/RMA.png";
import bundesliga from "../assets/leagues/bundesliga.png";
import laliga from "../assets/leagues/laliga.png";
import ligue1 from "../assets/leagues/ligue-1.png";
import premierLeague from "../assets/leagues/premier-league.png";
import serieA from "../assets/leagues/serie-a.png";
import ucl from "../assets/leagues/ucl.png";
import { cn } from "../lib/format";
import type { LeagueId } from "../types";

const CRESTS: Record<string, string> = {
  ARS: arsenal,
  BAR: barcelona,
  BAY: bayern,
  BVB: dortmund,
  CHE: chelsea,
  INT: inter,
  JUV: juventus,
  LIV: liverpool,
  MCI: manCity,
  MIL: milan,
  MUN: manUnited,
  PSG: psg,
  TOT: tottenham,
  RMA: realMadrid,
};

const LEAGUE_MARKS: Record<string, string> = {
  "premier-league": premierLeague,
  laliga,
  "serie-a": serieA,
  bundesliga,
  "ligue-1": ligue1,
  ucl,
};

export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="Scraypr"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("shrink-0 object-contain drop-shadow-[0_6px_18px_rgba(59,130,246,0.45)]", className)}
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[17px] font-bold tracking-tight text-white", className)}>
      Scraypr
    </span>
  );
}

/** Club crest. Falls back to a monogram tile for clubs without artwork. */
export function Crest({
  code,
  name,
  size = 40,
  className,
}: {
  code: string;
  name?: string;
  size?: number;
  className?: string;
}) {
  const src = CRESTS[code.toUpperCase()];
  if (src) {
    return (
      <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
        {/* Floodlit halo so navy crests (Spurs, City) stay legible on the dark UI */}
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.3)_0%,rgba(255,255,255,0.12)_48%,transparent_72%)]"
        />
        <img
          src={src}
          alt={name ?? code}
          width={size}
          height={size}
          style={{ width: size, height: size }}
          className={cn("relative object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.55)]", className)}
        />
      </span>
    );
  }
  return <Monogram text={name ?? code} size={size} className={className} />;
}

export function Monogram({
  text,
  size = 40,
  className,
}: {
  text: string;
  size?: number;
  className?: string;
}) {
  const initials = text
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.32) }}
      className={cn(
        "shrink-0 inline-flex items-center justify-center rounded-full font-display font-bold text-cyan-100",
        "bg-gradient-to-br from-ink-600 to-ink-800 ring-1 ring-cyan-300/25 shadow-inner",
        className
      )}
    >
      {initials}
    </span>
  );
}

/** Competition mark on a light tile so dark logos stay legible on navy. */
export function LeagueMark({
  leagueId,
  size = 24,
  className,
}: {
  leagueId: LeagueId | string;
  size?: number;
  className?: string;
}) {
  const src = LEAGUE_MARKS[leagueId];
  if (!src) {
    return <Monogram text={leagueId.replace(/-/g, " ")} size={size} className={className} />;
  }
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        "shrink-0 inline-flex items-center justify-center rounded-[7px] bg-white/95 p-[3px] shadow-[0_2px_8px_rgba(0,0,0,0.45)]",
        className
      )}
    >
      <img src={src} alt="" className="h-full w-full object-contain" />
    </span>
  );
}

export const STADIUM_BG = stadiumUrl;
