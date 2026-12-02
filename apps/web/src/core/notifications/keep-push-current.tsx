"use client";

import { useEffect } from "react";
import { pushSupport, renewIfRotated } from "@/components/settings/notifications";
import { pushPublicKey, removeSubscription, saveSubscription } from "./actions";

/**
 * Renews this device's notifications after the server's VAPID keys were rotated, on whatever page the app opens.
 * Asks the server for the key only when this device has notifications on. Shows nothing.
 */
export function KeepPushCurrent() {
  useEffect(() => {
    (async () => {
      if (pushSupport() !== "yes" || Notification.permission !== "granted") return;
      const registration = await navigator.serviceWorker.getRegistration();
      if (!(await registration?.pushManager.getSubscription())) return;
      const key = await pushPublicKey();
      if (key && registration)
        await renewIfRotated(registration, key, {
          save: saveSubscription,
          remove: removeSubscription,
        });
    })().catch(console.error);
  }, []);
  return null;
}
