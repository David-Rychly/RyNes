import {
  NOTIFICATION_KIND_IDS,
  type NotificationKind,
  type NotificationSettings,
  type PushPayload,
  type PushSubscriptionInput,
  type ScheduleNotification,
} from "@repo/shared/notifications";
import { drizzleNotificationsRepository } from "./drizzle-repository";
import { later as realLater, MAX_WAIT_MS, type Later } from "./later";
import { vapidPublicKey, webPush, type Push } from "./push";
import type { NotificationsRepository } from "./repository";

export function createNotificationsService(
  repo: NotificationsRepository,
  push: Push,
  later: Later,
  publicKey: () => string | null,
) {
  /** Sends to every device of the person; devices the push service no longer knows are forgotten. */
  async function sendToAll(userId: string, payload: PushPayload) {
    const devices = await repo.subscriptions(userId);
    const results = await Promise.allSettled(devices.map((d) => push(d, payload)));
    let sent = 0;
    for (const [i, result] of results.entries()) {
      if (result.status === "rejected") console.error("Push failed", result.reason);
      else if (result.value === "gone") await repo.forget(devices[i]!.endpoint);
      else sent++;
    }
    return sent;
  }

  const enabled = async (userId: string, kind: NotificationKind) =>
    (await repo.settings(userId))[kind] ?? true;

  return {
    async settings(userId: string): Promise<NotificationSettings> {
      const [devices, set] = await Promise.all([repo.subscriptions(userId), repo.settings(userId)]);
      return {
        publicKey: publicKey(),
        devices: devices.length,
        kinds: NOTIFICATION_KIND_IDS.map((kind) => ({ kind, enabled: set[kind] ?? true })),
      };
    },

    subscribe: (userId: string, input: PushSubscriptionInput) => repo.subscribe(userId, input),
    unsubscribe: (userId: string, endpoint: string) => repo.unsubscribe(userId, endpoint),
    setEnabled: (userId: string, kind: NotificationKind, on: boolean) =>
      repo.setEnabled(userId, kind, on),

    /** A notification right away, to check a device gets them. Returns how many devices it went to. */
    test: (userId: string) =>
      sendToAll(userId, {
        title: "Notifications work",
        body: "This is how the Family App will let you know.",
        url: "/settings",
        tag: "test",
      }),

    /**
     * Sends a notification at its time, unless it's replaced or cancelled first. Nothing is kept when the person
     * turned that kind off, has no devices, or it's further off than the server can wait.
     */
    async schedule(userId: string, input: ScheduleNotification, now = Date.now()) {
      const wait = Date.parse(input.at) - now;
      const devices = await repo.subscriptions(userId);
      if (wait > MAX_WAIT_MS || !devices.length || !(await enabled(userId, input.kind))) {
        await repo.cancel(userId, input.tag);
        return { scheduled: false };
      }
      const { tag, ticket } = await repo.schedule(userId, input);
      later(wait, async () => {
        const due = await repo.claim(userId, tag, ticket);
        if (due) await sendToAll(userId, { title: due.title, body: due.body, url: due.url, tag });
      });
      return { scheduled: true };
    },

    cancel: (userId: string, tag: string) => repo.cancel(userId, tag),
  };
}

export const notificationsService = createNotificationsService(
  drizzleNotificationsRepository,
  webPush,
  realLater,
  vapidPublicKey,
);
