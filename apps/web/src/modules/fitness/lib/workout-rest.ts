import type { WorkoutDraft } from "./workout-draft";

// The rest timer of a running workout. Each change takes the draft and gives back a new one.

/** Starts a rest of this many seconds; 0 stops any rest. */
export const startRest = (d: WorkoutDraft, seconds: number, now: number): WorkoutDraft =>
  seconds > 0
    ? { ...d, restUntil: now + seconds * 1000, restLength: seconds * 1000 }
    : { ...d, restUntil: null, restLength: null };

/** More rest, or less with a negative number; resting less than nothing ends it. */
export function addRest(d: WorkoutDraft, seconds: number, now: number): WorkoutDraft {
  const until = Math.max(d.restUntil ?? now, now) + seconds * 1000;
  if (until <= now) return skipRest(d);
  const length = Math.max((d.restLength ?? 0) + seconds * 1000, until - now);
  return { ...d, restUntil: until, restLength: length };
}

export const skipRest = (d: WorkoutDraft): WorkoutDraft => ({
  ...d,
  restUntil: null,
  restLength: null,
});

/** Changes how long to rest after each set of one exercise. */
export const setRestSeconds = (d: WorkoutDraft, key: string, seconds: number): WorkoutDraft => ({
  ...d,
  exercises: d.exercises.map((e) => (e.key === key ? { ...e, restSeconds: seconds } : e)),
});

/** What the rest notification says comes next: "Next: chest press, set 3." */
export function nextSetLine(d: WorkoutDraft) {
  for (const { exercise, sets } of d.exercises) {
    const i = sets.findIndex((s) => !s.done);
    if (i < 0) continue;
    const set = sets[i]!;
    const n = sets.slice(0, i + 1).filter((s) => !s.warmup).length;
    const which = set.warmup ? "warm-up" : `set ${n}`;
    return `Next: ${exercise.name.toLowerCase()}, ${which}.`;
  }
  return "Time for the next set.";
}
