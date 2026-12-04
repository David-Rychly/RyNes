import { z } from "zod";
import { Activity, Profile, ProfileInput, Sex } from "@repo/shared/health";
import { parseDecimal } from "./format";

export type ProfileDraft = {
  sex: Sex;
  birthYear: string;
  heightCm: string;
  activity: Activity;
  currentKg: string;
  targetKg: string;
  /** Empty: calculate it. */
  dailyKcal: string;
  /** "none", or the weekday's number. */
  fastDay: string;
};

export const toProfileDraft = (profile: Profile | null): ProfileDraft => ({
  sex: profile?.sex ?? "male",
  birthYear: profile ? String(profile.birthYear) : "",
  heightCm: profile ? String(profile.heightCm) : "",
  activity: profile?.activity ?? "sitting",
  currentKg: "",
  targetKg: profile ? String(profile.targetKg) : "",
  dailyKcal: profile ? String(profile.dailyKcal) : "",
  fastDay: profile?.fastDay === null || !profile ? "none" : String(profile.fastDay),
});

const decimal = z.string().transform(parseDecimal);

/**
 * The profile form: numbers stay text while typed. What it outputs is a `ProfileInput`.
 * `needsWeight` when there's no weigh-in yet, so today's weight is asked for.
 */
export const profileDraftSchema = (needsWeight: boolean) =>
  z.object({
    sex: Sex,
    birthYear: z.string().transform(Number).pipe(Profile.shape.birthYear),
    heightCm: z
      .string()
      .transform((t) => Math.round(Number(t)))
      .pipe(Profile.shape.heightCm),
    activity: Activity,
    currentKg: needsWeight
      ? decimal.pipe(ProfileInput.shape.currentKg.unwrap())
      : z.string().transform(() => null),
    targetKg: decimal.pipe(Profile.shape.targetKg),
    dailyKcal: z
      .string()
      .transform((t) => (t.trim() === "" ? null : Math.round(Number(t))))
      .pipe(ProfileInput.shape.dailyKcal),
    fastDay: z
      .string()
      .transform((v) => (v === "none" ? null : Number(v)))
      .pipe(ProfileInput.shape.fastDay),
  });
