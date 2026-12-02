import { madeWith, subscribe, subscriptionInput } from "./browser";
import type { NotificationActions } from "./types";

// One renewal at a time: the app shell and Settings both ask on the same page load.
let pending: Promise<PushSubscription | null> | null = null;

/**
 * This device's subscription, renewed first if it was made with an old key (the server's VAPID keys were rotated):
 * the old one is dropped, and a new one with the current key is saved. Permission is already given, so nothing is
 * asked; without it, the device ends up off.
 */
export function renewIfRotated(
  registration: ServiceWorkerRegistration,
  publicKey: string,
  actions: Pick<NotificationActions, "save" | "remove">,
) {
  pending ??= (async () => {
    const old = await registration.pushManager.getSubscription();
    if (!old || madeWith(old, publicKey)) return old;
    void actions.remove(old.endpoint);
    await old.unsubscribe();
    if (Notification.permission !== "granted") return null;
    const fresh = await subscribe(registration, publicKey);
    await actions.save(subscriptionInput(fresh));
    return fresh;
  })().finally(() => {
    pending = null;
  });
  return pending;
}
