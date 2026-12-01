"use server";

import { WorkoutInput, WorkoutSaved } from "@repo/shared/fitness";
import type { ActionResult, CreatedResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Saves a finished workout. On failure it stays on the phone, so it can be sent again. */
export async function saveWorkout(input: WorkoutInput): Promise<CreatedResult> {
  const parsed = WorkoutInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const sent = await send("/workouts", { method: "POST", body: JSON.stringify(parsed.data) });
  return sent.ok
    ? { status: "done", id: WorkoutSaved.parse(sent.body).id }
    : { status: "failed", error: sent.error };
}

/** Deletes one of the person's workouts, and with it its sets and records. */
export async function removeWorkout(id: string): Promise<ActionResult> {
  return toResult(await send(`/workouts/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
