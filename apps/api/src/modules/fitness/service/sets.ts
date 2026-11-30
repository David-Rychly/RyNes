import type { Exercise, SetTarget } from "@repo/shared/fitness";
import { FitnessError } from "./errors";

/** The set with only the numbers the exercise tracks: a time for timed exercises, reps for the rest. */
export function fitSet(set: SetTarget, exercise: Pick<Exercise, "name" | "tracking">): SetTarget {
  if (exercise.tracking === "time") {
    if (set.seconds === null)
      throw new FitnessError(400, `Add a time to every set of ${exercise.name}.`);
    return { ...set, reps: null };
  }
  if (set.reps === null) throw new FitnessError(400, `Add reps to every set of ${exercise.name}.`);
  return { ...set, seconds: null };
}

/** The name a copy gets: the same, unless the person already has a template called that. */
export function copyName(name: string, taken: string[]): string {
  const lower = new Set(taken.map((t) => t.toLowerCase()));
  if (!lower.has(name.toLowerCase())) return name;
  for (let n = 2; ; n++) {
    const candidate = `${name.slice(0, 54)} (${n})`;
    if (!lower.has(candidate.toLowerCase())) return candidate;
  }
}
