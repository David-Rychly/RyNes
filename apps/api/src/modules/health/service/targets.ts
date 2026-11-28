import type { Activity, Profile, Targets } from "@repo/shared/health";
import { addDays } from "../../../core/days";

const ACTIVITY_FACTOR: Record<Activity, number> = { sitting: 1.2, light: 1.375, active: 1.55 };
const DEFICIT = 500;
/** The calculated target never goes below this. */
const FLOOR = { male: 1500, female: 1200 };
const KCAL_PER_KG = 7700;
const PROTEIN_PER_TARGET_KG = 1.6;

type Body = Pick<Profile, "sex" | "birthYear" | "heightCm" | "activity">;

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Calories burned on a day: Mifflin-St Jeor times how active the person is. */
export function burnKcal(body: Body, kg: number, today: string): number {
  const age = Number(today.slice(0, 4)) - body.birthYear;
  const base = 10 * kg + 6.25 * body.heightCm - 5 * age + (body.sex === "male" ? 5 : -161);
  return Math.round(base * ACTIVITY_FACTOR[body.activity]);
}

/** A daily target 500 kcal under what's burned, to the nearest 50. */
export function suggestedKcal(body: Body, kg: number, today: string): number {
  return Math.max(FLOOR[body.sex], roundTo(burnKcal(body, kg, today) - DEFICIT, 50));
}

/** Everything that follows from the profile and the latest weight. */
export function computeTargets(profile: Profile, kg: number, today: string): Targets {
  const kgToGo = Math.max(0, Math.round((kg - profile.targetKg) * 10) / 10);

  // The daily target stays the same while the body burns less as it gets lighter, so the pace is estimated at
  // the weight halfway there. A fast day saves everything that day would burn.
  const halfway = burnKcal(profile, kg - kgToGo / 2, today);
  const fastDays = profile.fastDay === null ? 0 : 1;
  const weekDeficit = (7 - fastDays) * (halfway - profile.dailyKcal) + fastDays * halfway;
  const weeklyKg = Math.max(0, weekDeficit / KCAL_PER_KG);
  const onTheWay = kgToGo > 0 && weeklyKg >= 0.05;

  const share = (part: number) => roundTo(profile.dailyKcal * part, 10);
  return {
    proteinG: roundTo(profile.targetKg * PROTEIN_PER_TARGET_KG, 5),
    perSlot: { breakfast: share(0.27), lunch: share(0.38), dinner: share(0.35) },
    burnKcal: burnKcal(profile, kg, today),
    kgToGo,
    weeklyKg: Math.round(weeklyKg * 100) / 100,
    expectedBy: onTheWay ? addDays(today, Math.round((kgToGo / weeklyKg) * 7)) : null,
  };
}
