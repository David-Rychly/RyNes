"use client";

import { useEffect } from "react";

/**
 * Registers `public/sw.js`, which shows `offline.html` when a page can't load without a network.
 * Production only, so local dev never runs a stale worker.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Without the worker the app still works; only the offline page is missing.
    });
  }, []);

  return null;
}
