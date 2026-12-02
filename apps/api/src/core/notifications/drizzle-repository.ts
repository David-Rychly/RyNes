import { and, eq } from "drizzle-orm";
import type { NotificationKind } from "@repo/shared/notifications";
import { getDb } from "../db";
import type { NotificationsRepository, Scheduled } from "./repository";
import { notificationSettings, pushSubscriptions, scheduledNotifications } from "./schema";

const scheduled = scheduledNotifications;

const toScheduled = ({ kind, ...row }: typeof scheduled.$inferSelect): Scheduled => ({
  ...row,
  kind: kind as NotificationKind,
});

export const drizzleNotificationsRepository: NotificationsRepository = {
  async subscribe(userId, { endpoint, keys, device }) {
    const values = { userId, endpoint, p256dh: keys.p256dh, auth: keys.auth, device };
    await getDb()
      .insert(pushSubscriptions)
      .values(values)
      .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: values });
  },

  async unsubscribe(userId, endpoint) {
    await getDb()
      .delete(pushSubscriptions)
      .where(and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint)));
  },

  async forget(endpoint) {
    await getDb().delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  },

  async subscriptions(userId) {
    const rows = await getDb()
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, userId));
    return rows.map(({ endpoint, p256dh, auth }) => ({ endpoint, keys: { p256dh, auth } }));
  },

  async settings(userId) {
    const rows = await getDb()
      .select()
      .from(notificationSettings)
      .where(eq(notificationSettings.userId, userId));
    return Object.fromEntries(rows.map((r) => [r.kind, r.enabled]));
  },

  async setEnabled(userId, kind, enabled) {
    await getDb()
      .insert(notificationSettings)
      .values({ userId, kind, enabled })
      .onConflictDoUpdate({
        target: [notificationSettings.userId, notificationSettings.kind],
        set: { enabled },
      });
  },

  async schedule(userId, { at, ...input }) {
    const values = { ...input, userId, sendAt: new Date(at), ticket: crypto.randomUUID() };
    const [row] = await getDb()
      .insert(scheduled)
      .values(values)
      .onConflictDoUpdate({ target: [scheduled.userId, scheduled.tag], set: values })
      .returning();
    return toScheduled(row!);
  },

  async cancel(userId, tag) {
    await getDb()
      .delete(scheduled)
      .where(and(eq(scheduled.userId, userId), eq(scheduled.tag, tag)));
  },

  async claim(userId, tag, ticket) {
    const [row] = await getDb()
      .delete(scheduled)
      .where(
        and(eq(scheduled.userId, userId), eq(scheduled.tag, tag), eq(scheduled.ticket, ticket)),
      )
      .returning();
    return row && toScheduled(row);
  },
};
