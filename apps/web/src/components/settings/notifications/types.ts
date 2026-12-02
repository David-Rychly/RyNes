import type { NotifyResult } from "@/core/notifications/actions";

/** The server actions the card calls, passed in so stories can show every state. */
export type NotificationActions = {
  save: (subscription: unknown) => Promise<NotifyResult>;
  remove: (endpoint: string) => Promise<NotifyResult>;
  setKind: (kind: string, enabled: boolean) => Promise<NotifyResult>;
  test: () => Promise<NotifyResult>;
};

/**
 * Where this device stands. `install`: an iPhone or iPad, where only the app added to the Home Screen can get
 * notifications. `no-worker`: the service worker isn't running (it's registered in production builds only).
 */
export type DeviceState =
  "checking" | "unsupported" | "install" | "no-worker" | "no-server" | "blocked" | "off" | "on";
