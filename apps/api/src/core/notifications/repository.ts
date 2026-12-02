import type {
  NotificationKind,
  PushSubscriptionInput,
  ScheduleNotification,
} from "@repo/shared/notifications";

export type StoredSubscription = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

/** A notification on its way; `ticket` tells it apart from one that replaced it. */
export type Scheduled = Omit<ScheduleNotification, "at"> & {
  userId: string;
  ticket: string;
  sendAt: Date;
};

export interface NotificationsRepository {
  /** Saves a device for the person, taking it over from whoever had it. */
  subscribe(userId: string, input: PushSubscriptionInput): Promise<void>;
  /** Forgets a device, only when it's the person's own. */
  unsubscribe(userId: string, endpoint: string): Promise<void>;
  /** Forgets a device the push service says is gone. */
  forget(endpoint: string): Promise<void>;
  subscriptions(userId: string): Promise<StoredSubscription[]>;
  /** Kinds the person has set either way; the rest are on. */
  settings(userId: string): Promise<Partial<Record<NotificationKind, boolean>>>;
  setEnabled(userId: string, kind: NotificationKind, enabled: boolean): Promise<void>;
  /** Saves a notification to send later, replacing one with the same tag. Returns it with its new ticket. */
  schedule(userId: string, input: ScheduleNotification): Promise<Scheduled>;
  cancel(userId: string, tag: string): Promise<void>;
  /** Takes a notification off the list when it's still the same one, so only one wait ever sends it. */
  claim(userId: string, tag: string, ticket: string): Promise<Scheduled | undefined>;
}
