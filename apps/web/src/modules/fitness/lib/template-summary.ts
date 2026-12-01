import type { Tracking } from "@repo/shared/fitness";

type PlannedSet = {
  warmup: boolean;
  kg: number | null;
  reps: number | null;
  seconds: number | null;
};

/** 90 as "1:30", 45 as "0:45". */
export const formatSeconds = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const showKg = (kg: number) => `${String(kg).replace(".", ",")} kg`;

/** The plan in a few words: "3 sets × 8 reps at 70 kg", "1 warm-up, 3 sets: 10, 8, 6 reps". */
export function summarizeSets(sets: PlannedSet[], tracking: Tracking): string {
  const working = sets.filter((s) => !s.warmup);
  const warmups = sets.length - working.length;
  if (working.length === 0) return `${warmups} warm-up ${warmups === 1 ? "set" : "sets"}`;
  const amounts = working.map((s) =>
    tracking === "time" ? formatSeconds(s.seconds ?? 0) : String(s.reps ?? "?"),
  );
  const unit = tracking === "time" ? "" : " reps";
  const count = `${working.length} ${working.length === 1 ? "set" : "sets"}`;
  const plan =
    new Set(amounts).size === 1
      ? `${count} × ${amounts[0]}${unit}`
      : `${count}: ${amounts.join(", ")}${unit}`;
  const weights = new Set(working.map((s) => s.kg));
  const [kg] = weights;
  const weight = weights.size === 1 && kg ? ` at ${showKg(kg)}` : "";
  const warm = warmups ? `${warmups} warm-up${warmups === 1 ? "" : "s"}, ` : "";
  return `${warm}${plan}${weight}`;
}
