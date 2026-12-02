import webpush from "web-push";
import type { PushPayload } from "@repo/shared/notifications";
import type { StoredSubscription } from "./repository";

/**
 * Sends one push. "gone" means the device can be forgotten: it unsubscribed, the subscription expired, or it was
 * made with an older VAPID key (after a rotation). A device that's still on saves itself again when the app opens.
 */
export type Push = (to: StoredSubscription, payload: PushPayload) => Promise<"sent" | "gone">;

/** The server's public key for browsers to subscribe with; null until the VAPID keys are set. */
export const vapidPublicKey = () => process.env.VAPID_PUBLIC_KEY || null;

function vapid() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey)
    throw new Error("VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY aren't set.");
  return {
    publicKey,
    privateKey,
    subject: process.env.VAPID_SUBJECT || "mailto:admin@example.com",
  };
}

export const webPush: Push = async (to, payload) => {
  try {
    await webpush.sendNotification(to, JSON.stringify(payload), {
      vapidDetails: vapid(),
      // A rest that ran out an hour ago is no use: drop it if the phone stays offline.
      TTL: 300,
      urgency: "high",
    });
    return "sent";
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode;
    if (status && [401, 403, 404, 410].includes(status)) return "gone";
    throw err;
  }
};
