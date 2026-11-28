import type { WeightEntry } from "@repo/shared/health";
import { daysUntil } from "@/lib/days";

export type ChartPoint = WeightEntry & { x: number; y: number };

/**
 * Where each weigh-in and the target sit in a 100 by 100 box: days across, kilograms up, with a kilogram of
 * room above and below. `weights` is oldest first and not empty.
 */
export function weightChart(weights: WeightEntry[], targetKg: number) {
  const values = [...weights.map((w) => w.kg), targetKg];
  const min = Math.floor(Math.min(...values) - 1);
  const max = Math.ceil(Math.max(...values) + 1);
  const first = weights[0]!.day;
  const span = daysUntil(weights.at(-1)!.day, first);
  const toY = (kg: number) => ((max - kg) / (max - min)) * 100;
  const points: ChartPoint[] = weights.map((w) => ({
    ...w,
    x: span === 0 ? 50 : (daysUntil(w.day, first) / span) * 100,
    y: toY(w.kg),
  }));
  return { points, targetY: toY(targetKg), min, max };
}

/** Kilograms down since the first weigh-in; negative when up. */
export const lostKg = (weights: WeightEntry[]) =>
  weights.length === 0 ? 0 : Math.round((weights[0]!.kg - weights.at(-1)!.kg) * 10) / 10;
