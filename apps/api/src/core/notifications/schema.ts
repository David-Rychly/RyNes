import { boolean, index, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "../users/schema";

/** Each device a person turned notifications on for. A device signed in as someone else moves to them. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text().notNull().unique(),
    p256dh: text().notNull(),
    auth: text().notNull(),
    device: text().notNull().default(""),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId)],
);

/** Kinds a person turned off or back on. A kind without a row is on. */
export const notificationSettings = pgTable(
  "notification_settings",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text().notNull(),
    enabled: boolean().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.kind] })],
);

/**
 * Notifications on their way, one per person and tag: a newer one replaces it, with a new ticket, so the wait
 * for the old one finds its ticket gone and sends nothing.
 */
export const scheduledNotifications = pgTable(
  "scheduled_notifications",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tag: text().notNull(),
    kind: text().notNull(),
    ticket: uuid().notNull().defaultRandom(),
    sendAt: timestamp({ withTimezone: true }).notNull(),
    title: text().notNull(),
    body: text().notNull(),
    url: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.tag] })],
);
