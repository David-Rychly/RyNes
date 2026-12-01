import {
  MEASURES,
  sessionBest,
  type ExerciseSession,
  type Measure,
  type SetTarget,
  type Tracking,
} from "@repo/shared/fitness";
import { formatNumber, formatVolume } from "./history";
import { formatSeconds } from "./template-summary";

/** What a measure is called on the chart and in the records. Added kg reads differently without a barbell. */
export function measureLabel(measure: Measure, tracking: Tracking) {
  const labels: Record<Measure, [chart: string, record: string]> = {
    estMax: ["Est. max", "Best estimated max"],
    topKg:
      tracking === "weight" ? ["Top weight", "Heaviest weight"] : ["Added kg", "Most weight added"],
    volume: ["Volume", "Most volume"],
    reps: ["Most reps", "Most reps"],
    totalReps: ["Total reps", "Most reps in a workout"],
    seconds: ["Longest", "Longest"],
  };
  const [chart, record] = labels[measure];
  return { chart, record };
}

/** A measure's value alone: "63,8 kg", "45 reps", "1:30". */
export function formatMeasure(value: number, measure: Measure) {
  if (measure === "volume") return formatVolume(value);
  if (measure === "reps" || measure === "totalReps") return `${value} reps`;
  if (measure === "seconds") return formatSeconds(value);
  return `${formatNumber(value)} kg`;
}

/** The set behind a record: "55 kg × 5", "+10 kg × 8", "12 reps", "+5 kg 1:30". */
export function formatBestSet(set: SetTarget, tracking: Tracking) {
  const kg = set.kg ? `${formatNumber(set.kg)} kg` : "";
  if (tracking === "time")
    return [kg && `+${kg}`, formatSeconds(set.seconds ?? 0)].join(" ").trim();
  if (tracking === "bodyweight") return kg ? `+${kg} × ${set.reps}` : `${set.reps} reps`;
  return `${kg || "0 kg"} × ${set.reps}`;
}

export type Best = { measure: Measure; value: number; set: SetTarget | null; finishedAt: string };

/** The best ever by each measure that applies, and when it was first done. */
export function bests(sessions: ExerciseSession[], tracking: Tracking): Best[] {
  return MEASURES[tracking].flatMap((measure) => {
    let best: Best | null = null;
    for (const { sets, finishedAt } of sessions) {
      const found = sessionBest(sets, measure);
      if (found && (!best || found.value > best.value)) best = { measure, ...found, finishedAt };
    }
    return best ? [best] : [];
  });
}

/** How far back the chart looks. */
export const RANGES = {
  "1m": { label: "1 m", days: 30 },
  "3m": { label: "3 m", days: 91 },
  "1y": { label: "1 y", days: 365 },
  all: { label: "All", days: null },
} as const;
export type Range = keyof typeof RANGES;

const DAY = 86_400_000;
const inRange = (sessions: ExerciseSession[], range: Range, now: Date) => {
  const days = RANGES[range].days;
  return days === null
    ? sessions
    : sessions.filter((s) => Date.parse(s.finishedAt) >= now.getTime() - days * DAY);
};

/** Three months when that shows a line, otherwise everything. */
export const defaultRange = (sessions: ExerciseSession[], now: Date): Range =>
  inRange(sessions, "3m", now).length >= 2 ? "3m" : "all";

export type ProgressPoint = { at: string; value: number; x: number; y: number };

/** The points of one measure over the range, placed in a 100 × 100 box, with the axis ends. */
export function progressChart(
  sessions: ExerciseSession[],
  measure: Measure,
  range: Range,
  now: Date,
) {
  const values = inRange(sessions, range, now).flatMap((s) => {
    const best = sessionBest(s.sets, measure);
    return best ? [{ at: s.finishedAt, value: best.value }] : [];
  });
  if (values.length === 0) return null;
  const lo = Math.min(...values.map((v) => v.value));
  const hi = Math.max(...values.map((v) => v.value));
  const pad = (hi - lo) * 0.15 || Math.max(1, hi * 0.05);
  const min = Math.max(0, Math.floor(lo - pad));
  const max = Math.ceil(hi + pad);
  const start = Date.parse(values[0]!.at);
  const span = Date.parse(values.at(-1)!.at) - start;
  const points: ProgressPoint[] = values.map((v) => ({
    ...v,
    x: span === 0 ? 50 : ((Date.parse(v.at) - start) / span) * 100,
    y: ((max - v.value) / (max - min)) * 100,
  }));
  return { points, min, max };
}
