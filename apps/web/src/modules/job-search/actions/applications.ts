"use server";

import { Application, ApplicationInput } from "@repo/shared/job-search";
import type { ActionResult, SaveResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Adds an application (`id` null) or saves changes to one, steps included. */
export async function saveApplication(id: string | null, input: ApplicationInput): Promise<SaveResult> {
  const parsed = ApplicationInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const path = id ? `/applications/${encodeURIComponent(id)}` : "/applications";
  const sent = await send(path, { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) });
  if (!sent.ok) return { status: "failed", error: sent.error };
  return { status: "done", id: Application.parse(sent.body).id };
}

export async function removeApplication(id: string): Promise<ActionResult> {
  return toResult(await send(`/applications/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
