"use server";

import { Template, TemplateInput } from "@repo/shared/fitness";
import type { ActionResult, CreatedResult } from "../lib";
import { invalid, send, toResult } from "./send";

const path = (id: string) => `/templates/${encodeURIComponent(id)}`;

/** The saved or copied template's id, from what the API answered. */
const toCreated = (sent: Awaited<ReturnType<typeof send>>): CreatedResult =>
  sent.ok
    ? { status: "done", id: Template.parse(sent.body).id }
    : { status: "failed", error: sent.error };

/** Makes a template (`id` null) or saves changes to one of the person's own. */
export async function saveTemplate(
  id: string | null,
  input: TemplateInput,
): Promise<CreatedResult> {
  const parsed = TemplateInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const init = { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) };
  return toCreated(await send(id ? path(id) : "/templates", init));
}

/** Deletes one of the person's templates. Past workouts keep what was done. */
export async function removeTemplate(id: string): Promise<ActionResult> {
  return toResult(await send(path(id), { method: "DELETE" }));
}

/** Copies anyone's template into the person's own. */
export async function copyTemplate(id: string): Promise<CreatedResult> {
  return toCreated(await send(`${path(id)}/copy`, { method: "POST" }));
}
