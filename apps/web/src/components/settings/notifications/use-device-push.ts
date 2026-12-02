"use client";

import { useEffect, useState } from "react";
import { pushSupport, subscribe, subscriptionInput } from "./browser";
import { renewIfRotated } from "./renew";
import type { DeviceState, NotificationActions } from "./types";

/**
 * Whether this device gets notifications, and turning them on or off. A device that's already on is saved again
 * each time, so the server knows it even after the person signed in as someone else (renewed first after a VAPID
 * key rotation, see renew.ts).
 */
export function useDevicePush(publicKey: string | null, actions: NotificationActions) {
  const [state, setState] = useState<DeviceState>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const settle = (next: DeviceState) => live && setState(next);
    (async () => {
      if (!publicKey) return settle("no-server");
      const support = pushSupport();
      if (support !== "yes") return settle(support === "install" ? "install" : "unsupported");
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) return settle("no-worker");
      if (Notification.permission === "denied") return settle("blocked");
      const sub = await renewIfRotated(registration, publicKey, actions);
      if (sub) void actions.save(subscriptionInput(sub));
      settle(sub ? "on" : "off");
    })().catch(() => settle("unsupported"));
    return () => {
      live = false;
    };
    // Checked once; turning on and off sets the state itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicKey]);

  async function run(work: () => Promise<DeviceState>) {
    setBusy(true);
    setError(null);
    try {
      setState(await work());
    } catch {
      setError("That didn't work. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const turnOn = () =>
    run(async () => {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
      const registration = await navigator.serviceWorker.ready;
      const sub = await subscribe(registration, publicKey!);
      const saved = await actions.save(subscriptionInput(sub));
      if (saved.ok) return "on";
      await sub.unsubscribe();
      setError(saved.error);
      return "off";
    });

  const turnOff = () =>
    run(async () => {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      if (sub) {
        await actions.remove(sub.endpoint);
        await sub.unsubscribe();
      }
      return "off";
    });

  return { state, busy, error, turnOn, turnOff };
}
