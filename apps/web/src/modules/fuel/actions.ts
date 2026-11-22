"use server";

import { refresh } from "next/cache";
import { FetchPricesResult } from "@repo/shared/fuel";
import { getCurrentUser } from "@/core/auth/session";
import { API_URL } from "@/lib/api";

export type FetchNowState =
  | { status: "idle" }
  | { status: "done"; saved: number; at: string }
  | { status: "failed"; error: string };

/**
 * Runs the morning price fetch now, through the same job route Vercel Cron calls. Sends CRON_SECRET when it's
 * set (deployments); locally the API allows the call without it.
 */
export async function fetchPricesNow(): Promise<FetchNowState> {
  // Anyone can post to a server action, so it checks for a session itself before using CRON_SECRET.
  await getCurrentUser();
  const secret = process.env.CRON_SECRET;
  try {
    const res = await fetch(`${API_URL}/api/fuel/jobs/fetch-prices`, {
      headers: secret ? { Authorization: `Bearer ${secret}` } : undefined,
      cache: "no-store",
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const error =
        body && typeof body === "object" && "error" in body && typeof body.error === "string"
          ? body.error
          : `API error ${res.status}`;
      return { status: "failed", error };
    }
    const { saved, at } = FetchPricesResult.parse(body);
    refresh();
    return { status: "done", saved, at };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : String(err) };
  }
}
