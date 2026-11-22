"use client";

import { WifiOff } from "lucide-react";
import { useOffline } from "next/offline";
import { BottomNotice } from "./bottom-notice";

/** Shown on every page while the phone has no connection. Next.js holds pages and saves and retries them. */
export function OfflineBanner() {
  return useOffline() ? <OfflineNotice /> : null;
}

/** The banner itself, without the connection check, so stories can show it. */
export function OfflineNotice() {
  return (
    <BottomNotice>
      <WifiOff aria-hidden className="size-5 shrink-0 text-warning" strokeWidth={1.75} />
      <p className="type-small">
        <span className="text-foreground">You&apos;re offline.</span>{" "}
        <span className="text-muted-foreground">Anything you saved will go through once you&apos;re back.</span>
      </p>
    </BottomNotice>
  );
}
