import "server-only";
import { NotificationSettings } from "@repo/shared/notifications";
import { apiFetch } from "@/lib/api";

/** The person's notification settings and the key a browser subscribes with. */
export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  const res = await apiFetch("/api/notifications");
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return NotificationSettings.parse(await res.json());
}
