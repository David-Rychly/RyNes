"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { TaskInput, TaskStatus, TaskStatusResult } from "@repo/shared/tasks";
import { getCurrentUser } from "@/core/auth/session";
import { apiErrorMessage, apiFetch } from "@/lib/api";

export type TaskActionResult = { status: "done" } | { status: "failed"; error: string };
export type StatusActionResult =
  | { status: "done"; streakKept: number | null }
  | { status: "failed"; error: string };

const OFFLINE = "Couldn't reach the server. Try again in a moment.";

/** Sends one change to the API, refreshes the page's data and hands back the body. */
async function send(path: string, init: RequestInit): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
  // Anyone can post to a server action, so each one checks for a session itself. The API turns guests away.
  await getCurrentUser();
  try {
    const res = await apiFetch(`/api/tasks${path}`, init);
    if (!res.ok) return { ok: false, error: await apiErrorMessage(res) };
    refresh();
    return { ok: true, body: res.status === 204 ? null : await res.json() };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: OFFLINE };
  }
}

/** Adds a task (`id` null) or saves changes to one. */
export async function saveTask(id: string | null, input: TaskInput): Promise<TaskActionResult> {
  const parsed = TaskInput.safeParse(input);
  if (!parsed.success) return { status: "failed", error: parsed.error.issues[0]?.message ?? "Check the details." };
  const result = await send(id ? `/items/${encodeURIComponent(id)}` : "/items", {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(parsed.data),
  });
  return result.ok ? { status: "done" } : { status: "failed", error: result.error };
}

/** Ticks a task off, starts it, or puts it back on the list. */
export async function setTaskStatus(id: string, status: TaskStatus): Promise<StatusActionResult> {
  const parsed = TaskStatus.safeParse(status);
  if (!parsed.success) return { status: "failed", error: "That isn't a status." };
  const result = await send(`/items/${encodeURIComponent(id)}/status`, {
    method: "PUT",
    body: JSON.stringify({ status: parsed.data }),
  });
  if (!result.ok) return { status: "failed", error: result.error };
  return { status: "done", streakKept: TaskStatusResult.parse(result.body).streakKept };
}

/** Removes a task. What was finished still counts towards the streak. */
export async function deleteTask(id: string): Promise<TaskActionResult> {
  const result = await send(`/items/${encodeURIComponent(id)}`, { method: "DELETE" });
  return result.ok ? { status: "done" } : { status: "failed", error: result.error };
}
