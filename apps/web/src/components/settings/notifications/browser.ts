// What the browser can do about push, and how it describes itself.

/** The VAPID key as the bytes `pushManager.subscribe` wants. */
export function keyBytes(base64url: string) {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

/** A subscription as the API takes it, with a name to tell the person's devices apart. */
export const subscriptionInput = (sub: PushSubscription) => ({
  ...sub.toJSON(),
  device: deviceName(),
});

/** Subscribes this device to push with the server's key. */
export const subscribe = (registration: ServiceWorkerRegistration, publicKey: string) =>
  registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(publicKey),
  });

/** Whether a subscription was made with this key; false after the server's keys were rotated. */
export function madeWith(sub: PushSubscription, publicKey: string) {
  const used = sub.options.applicationServerKey;
  if (!used) return true; // The browser doesn't say, so assume it's current.
  const want = keyBytes(publicKey);
  const have = new Uint8Array(used);
  return have.length === want.length && have.every((b, i) => b === want[i]);
}

const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const installed = () =>
  matchMedia("(display-mode: standalone)").matches ||
  (navigator as { standalone?: boolean }).standalone === true;

/** Whether this browser can get push at all; on iOS that takes the app added to the Home Screen. */
export function pushSupport(): "yes" | "install" | "no" {
  const can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (can) return "yes";
  return isIos() && !installed() ? "install" : "no";
}

/** "iPhone", "Chrome on Windows": enough to tell a person's devices apart. */
export function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || isIos()) return "iPad";
  const os = /Android/.test(ua)
    ? "Android"
    : /Windows/.test(ua)
      ? "Windows"
      : /Mac OS X/.test(ua)
        ? "Mac"
        : /Linux/.test(ua)
          ? "Linux"
          : "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
      ? "Firefox"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Safari\//.test(ua)
          ? "Safari"
          : "";
  return [browser, os].filter(Boolean).join(" on ") || "This device";
}
