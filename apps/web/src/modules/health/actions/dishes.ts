"use server";

import { DishInput } from "@repo/shared/health";
import type { ActionResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Adds a dish (`id` null) or saves changes to one. */
export async function saveDish(id: string | null, input: DishInput): Promise<ActionResult> {
  const parsed = DishInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const init = { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) };
  return toResult(await send(id ? `/dishes/${encodeURIComponent(id)}` : "/dishes", init));
}

/** Takes a dish off the list and out of the plan from today on. */
export async function removeDish(id: string): Promise<ActionResult> {
  return toResult(await send(`/dishes/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
