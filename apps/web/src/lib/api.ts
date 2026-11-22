import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "@repo/shared/auth";
import { getSessionToken } from "@/core/auth/session";

// Read on the server only, so the browser never talks to the API directly.
export const API_URL = process.env.API_URL ?? "http://localhost:4000";

/**
 * Calls the API as the signed-in user. Sends to sign-in when there's no session or the API turns it down (the
 * account was removed). Inside a try/catch, pass errors through `unstable_rethrow` so that redirect still works.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${await getSessionToken()}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (res.status === 401) redirect("/login");
  return res;
}

/** The API's own sentence for what went wrong, or the status when it didn't send one. */
export async function apiErrorMessage(res: Response): Promise<string> {
  const body = ApiError.safeParse(await res.json().catch(() => null));
  return body.success ? body.data.error : `API error ${res.status}`;
}
