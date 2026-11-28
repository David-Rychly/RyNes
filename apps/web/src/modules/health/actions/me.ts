"use server";

import { DayKey } from "@repo/shared/days";
import { ProfileInput, WeightInput } from "@repo/shared/health";
import type { ActionResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Saves the signed-in person's numbers. */
export async function saveProfile(input: ProfileInput): Promise<ActionResult> {
  const parsed = ProfileInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  return toResult(await send("/me/profile", { method: "PUT", body: JSON.stringify(parsed.data) }));
}

/** Adds a weigh-in, or replaces that day's. */
export async function saveWeight(day: string, kg: number): Promise<ActionResult> {
  const on = DayKey.safeParse(day);
  if (!on.success) return invalid(on.error.issues[0]?.message);
  const body = WeightInput.safeParse({ kg });
  if (!body.success) return invalid(body.error.issues[0]?.message);
  return toResult(
    await send(`/me/weights/${on.data}`, { method: "PUT", body: JSON.stringify(body.data) }),
  );
}

export async function removeWeight(day: string): Promise<ActionResult> {
  const on = DayKey.safeParse(day);
  if (!on.success) return invalid();
  return toResult(await send(`/me/weights/${on.data}`, { method: "DELETE" }));
}
