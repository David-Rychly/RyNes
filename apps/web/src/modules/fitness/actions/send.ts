import "server-only";
import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getCurrentUser } from "@/core/auth/session";
import { apiErrorMessage, apiFetch } from "@/lib/api";

const OFFLINE = "Couldn't reach the server. Try again in a moment.";

/** Sends one change to the API, refreshes the page's data and hands back the body. */
export async function send(
  path: string,
  init: RequestInit,
): Promise<{ ok: true; body: unknown } | { ok: false; error: string }> {
  // Anyone can post to a server action, so each one checks for a session itself. The API turns guests away.
  await getCurrentUser();
  try {
    const res = await apiFetch(`/api/fitness${path}`, init);
    if (!res.ok) return { ok: false, error: await apiErrorMessage(res) };
    refresh();
    return { ok: true, body: res.status === 204 ? null : await res.json() };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: OFFLINE };
  }
}

export const toResult = (sent: { ok: true } | { ok: false; error: string }) =>
  sent.ok ? ({ status: "done" } as const) : ({ status: "failed", error: sent.error } as const);

export const invalid = (error = "Check the details.") => ({ status: "failed", error }) as const;
