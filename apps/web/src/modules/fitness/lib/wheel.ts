import type { Equipment } from "@repo/shared/fitness";
import { readNumber } from "./template-draft";

export type SetField = "kg" | "reps" | "seconds";

/** How much one row of the wheel adds: plates go up by 2,5 kg, dumbbells and kettlebells by 1. */
export function wheelStep(field: SetField, equipment: Equipment) {
  if (field === "reps") return 1;
  if (field === "seconds") return 5;
  return equipment === "dumbbell" || equipment === "kettlebell" ? 1 : 2.5;
}

/** Where the wheel starts: what's typed, else last time's, else a usual value. */
export function wheelStart(typed: string, last: number | null, field: SetField) {
  const value = readNumber(typed) ?? last;
  if (value !== null) return value;
  return field === "reps" ? 10 : field === "seconds" ? 30 : 0;
}

/**
 * The value `steps` rows away from the start, on the step's grid (47,3 kg goes to 50 and 45), or null below zero.
 */
export function wheelValue(start: number, steps: number, step: number) {
  if (steps === 0) return start;
  const value = Math.round((start + steps * step) / step) * step;
  return value < 0 ? null : Math.round(value * 100) / 100;
}
