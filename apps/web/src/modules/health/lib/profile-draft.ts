import { ProfileInput, type Activity, type Profile, type Sex } from "@repo/shared/health";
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

/** What to send, or the first thing to fix. `needsWeight` when there's no weigh-in yet. */
export const parseProfile = (draft: ProfileDraft, needsWeight: boolean) =>
  ProfileInput.safeParse({
    sex: draft.sex,
    birthYear: Number(draft.birthYear),
    heightCm: Math.round(Number(draft.heightCm)),
    activity: draft.activity,
    currentKg: needsWeight ? parseDecimal(draft.currentKg) : null,
    targetKg: parseDecimal(draft.targetKg),
    dailyKcal: draft.dailyKcal.trim() === "" ? null : Math.round(Number(draft.dailyKcal)),
    fastDay: draft.fastDay === "none" ? null : Number(draft.fastDay),
  });
