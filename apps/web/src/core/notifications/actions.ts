"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import {
  NotificationKind,
  PushSubscriptionInput,
  ScheduleNotification,
} from "@repo/shared/notifications";
import { getCurrentUser } from "@/core/auth/session";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import { fetchNotificationSettings } from "./api";

export type NotifyResult = { ok: true } | { ok: false; error: string };

/** Sends one change to the API. Anyone can post to a server action, so each one checks the session first. */
async function send(path: string, init: RequestInit, reload = true): Promise<NotifyResult> {
  await getCurrentUser();
  try {
    const res = await apiFetch(path, init);
    if (!res.ok) return { ok: false, error: await apiErrorMessage(res) };
    if (reload) refresh();
    return { ok: true };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "Couldn't reach the server. Try again in a moment." };
  }
}

const json = (method: string, body: unknown) => ({ method, body: JSON.stringify(body) });

/** The key browsers subscribe with, or null when the server has none or can't be reached. */
export async function pushPublicKey(): Promise<string | null> {
  await getCurrentUser();
  try {
    return (await fetchNotificationSettings()).publicKey;
  } catch (err) {
    unstable_rethrow(err);
    return null;
  }
}

/** Starts sending this device the person's notifications. */
export async function saveSubscription(input: unknown): Promise<NotifyResult> {
  const parsed = PushSubscriptionInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "This browser gave an odd subscription." };
  return send("/api/notifications/subscriptions", json("POST", parsed.data));
}

export async function removeSubscription(endpoint: string): Promise<NotifyResult> {
  return send("/api/notifications/subscriptions", json("DELETE", { endpoint }));
}

export async function setNotificationKind(kind: string, enabled: boolean): Promise<NotifyResult> {
  const parsed = NotificationKind.safeParse(kind);
  if (!parsed.success) return { ok: false, error: "There's no such notification." };
  return send(`/api/notifications/kinds/${parsed.data}`, json("PUT", { enabled }));
}

export async function sendTestNotification(): Promise<NotifyResult> {
  return send("/api/notifications/test", { method: "POST" }, false);
}

/**
 * Sends a notification at `at`, replacing any with the same tag; with `at` null, cancels it. Used by modules for
 * timers, such as the rest between sets. Failing is fine: the app still tells the person while it's open.
 */
export async function scheduleNotification(
  tag: string,
  notification: Omit<ScheduleNotification, "tag"> | null,
): Promise<NotifyResult> {
  if (!notification)
    return send(
      `/api/notifications/scheduled/${encodeURIComponent(tag)}`,
      { method: "DELETE" },
      false,
    );
  const parsed = ScheduleNotification.safeParse({ ...notification, tag });
  if (!parsed.success) return { ok: false, error: "That notification isn't right." };
  return send("/api/notifications/scheduled", json("PUT", parsed.data), false);
}
