// Service worker for the installed app. It does two things: when opening a page fails because there's no
// network, show /offline.html instead of the browser's error page; and show push notifications. It caches
// nothing else, so signed-in pages and family data never sit in the cache. Bump VERSION when offline.html
// changes.
const VERSION = "v1";
const CACHE = `family-offline-${VERSION}`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("family-offline-") && key !== CACHE)
          .map((key) => caches.delete(key)),
      );
      // Lets the page request go straight to the network while the worker starts up.
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;

  event.respondWith(
    (async () => {
      try {
        const preloaded = await event.preloadResponse;
        return preloaded || (await fetch(event.request));
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match(OFFLINE_URL)) || Response.error();
      }
    })(),
  );
});

// A push from the API: { title, body, url, tag } (see @repo/shared/notifications). While the app is on screen it
// already tells the person itself (the rest timer beeps), so the notification is shown only when it isn't.
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const onScreen = windows.some((w) => w.visibilityState === "visible" && w.focused);
      if (onScreen && data.tag !== "test") return;
      await self.registration.showNotification(data.title || "Family App", {
        body: data.body || "",
        tag: data.tag,
        renotify: Boolean(data.tag),
        icon: "/icon-192x192.png",
        badge: "/icon-192x192.png",
        data: { url: data.url || "/" },
      });
    })(),
  );
});

// Tapping a notification opens its page, in the app's window when one is open.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin);
      if (open) {
        await open.focus();
        return open.navigate(url);
      }
      return self.clients.openWindow(url);
    })(),
  );
});
