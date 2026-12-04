/**
 * Calendar-aligned fixtures. The ported match data is hand-written, so its day
 * buckets are realigned to the real clock on load: three fixtures today, two
 * tomorrow, the rest later this week. Kick-off times that have already passed
 * roll forward so "Today" always has something to count down to.
 */

import { SCRAYPR_MATCHES, type MatchData } from "../data/scraypr-data";

function parseKickoff(label: string): [number, number] {
  const m = label.match(/(\d{1,2}):(\d{2})/);
  return m ? [Number(m[1]), Number(m[2])] : [20, 0];
}

function build(): MatchData[] {
  const now = new Date();
  return SCRAYPR_MATCHES.map((m, i) => {
    const bucket: MatchData["dayBucket"] = i < 3 ? "today" : i < 5 ? "tomorrow" : "week";
    const [hours, minutes] = parseKickoff(m.kickoff);
    const when = new Date(now);
    when.setDate(now.getDate() + (bucket === "today" ? 0 : bucket === "tomorrow" ? 1 : 2 + (i % 3)));
    when.setHours(hours, minutes, 0, 0);
    if (bucket === "today" && when.getTime() <= now.getTime()) {
      when.setTime(now.getTime() + (45 + i * 40) * 60_000);
    }
    const dateLabel =
      bucket === "today"
        ? "Today"
        : bucket === "tomorrow"
          ? "Tomorrow"
          : when.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    return {
      ...m,
      dayBucket: bucket,
      dateLabel,
      kickoff: when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      kickoffDate: when.toISOString(),
    };
  });
}

const FIXTURES = build();

export function fixtures(): MatchData[] {
  return FIXTURES;
}
