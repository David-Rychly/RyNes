import { z } from "zod";

// Push notifications: each person turns them on per device, then picks which kinds they want. Every kind the app
// can send is listed here, so Settings can show them all.

export const NOTIFICATION_KIND_IDS = ["fitness.restOver"] as const;
export const NotificationKind = z.enum(NOTIFICATION_KIND_IDS);
export type NotificationKind = z.infer<typeof NotificationKind>;

/** What Settings says about each kind, grouped by the part of the app that sends it. */
export const NOTIFICATION_KINDS: Record<
  NotificationKind,
  { group: string; label: string; description: string }
> = {
  "fitness.restOver": {
    group: "Fitness",
    label: "Rest's over",
    description: "When the rest between sets runs out and the app isn't on screen.",
  },
};

/** A browser's push subscription, as `PushSubscription.toJSON()` gives it, with a name for the device. */
export const PushSubscriptionInput = z.object({
  endpoint: z.url().max(1000),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  /** "iPhone", "Chrome on Windows": so a person can tell their devices apart. */
  device: z.string().trim().max(80),
});
export type PushSubscriptionInput = z.infer<typeof PushSubscriptionInput>;

export const RemoveSubscription = z.object({ endpoint: z.url().max(1000) });

/** A person's notification settings, and the key the browser needs to subscribe. */
export const NotificationSettings = z.object({
  /** The server's VAPID public key; null when push isn't set up on the server. */
  publicKey: z.string().nullable(),
  /** How many of the person's devices get notifications. */
  devices: z.int(),
  kinds: z.array(z.object({ kind: NotificationKind, enabled: z.boolean() })),
});
export type NotificationSettings = z.infer<typeof NotificationSettings>;

export const SetKindEnabled = z.object({ enabled: z.boolean() });

/**
 * A notification to send later, such as when a rest runs out. A newer one with the same `tag` replaces it, so a
 * timer that changes keeps just one on the way.
 */
export const ScheduleNotification = z.object({
  kind: NotificationKind,
  tag: z.string().trim().min(1).max(60),
  at: z.iso.datetime({ offset: true }),
  title: z.string().trim().min(1).max(80),
  body: z.string().trim().max(200),
  /** The page to open when it's tapped, within the app. */
  url: z.string().startsWith("/").max(200),
});
export type ScheduleNotification = z.infer<typeof ScheduleNotification>;

/** What the service worker gets in each push. */
export type PushPayload = { title: string; body: string; url: string; tag: string };
