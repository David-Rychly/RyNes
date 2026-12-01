import type { SetTarget, Tracking } from "@repo/shared/fitness";
import { formatSeconds } from "./template-summary";

const kg = (value: number) => String(value).replace(".", ",");

/** A done set in a few characters: "30 × 10", "+5 × 8", "0:45". */
export function formatSet(set: SetTarget | undefined, tracking: Tracking): string {
  if (!set) return "–";
  if (tracking === "time") {
    const time = formatSeconds(set.seconds ?? 0);
    return set.kg ? `+${kg(set.kg)} ${time}` : time;
  }
  const reps = String(set.reps ?? "?");
  if (tracking === "bodyweight") return set.kg ? `+${kg(set.kg)} × ${reps}` : reps;
  return set.kg === null ? `${reps} reps` : `${kg(set.kg)} × ${reps}`;
}
