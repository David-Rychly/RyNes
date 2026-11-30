"use server";

import { ExerciseInput } from "@repo/shared/fitness";
import type { ActionResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Adds an exercise (`id` null) or saves changes to one. */
export async function saveExercise(id: string | null, input: ExerciseInput): Promise<ActionResult> {
  const parsed = ExerciseInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const init = { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) };
  return toResult(await send(id ? `/exercises/${encodeURIComponent(id)}` : "/exercises", init));
}

/** Takes an exercise off the list. Past workouts keep it. */
export async function removeExercise(id: string): Promise<ActionResult> {
  return toResult(await send(`/exercises/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
