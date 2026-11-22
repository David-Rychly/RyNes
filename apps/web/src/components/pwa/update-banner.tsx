"use client";

import { useEffect, useState } from "react";
import { RotateCw, X } from "lucide-react";
import { useOffline } from "next/offline";
import { Button } from "@repo/ui/components/button";
import { BottomNotice } from "./bottom-notice";

/** The version this page was built as; `/version` answers with the one that's deployed now. See next.config.ts. */
const LOADED_VERSION = process.env.APP_VERSION;
const CHECK_EVERY_MS = 5 * 60 * 1000;

/**
 * Offers a refresh once a new version is deployed. The installed app can stay open for days, so it checks
 * when it comes back to the foreground and every few minutes while it's on screen. Production only.
 */
export function UpdateBanner() {
  const offline = useOffline();
  const [available, setAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || available) return;

    let active = true;
    async function check() {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/version", { cache: "no-store" });
        if (!response.ok) return;
        const { version } = (await response.json()) as { version?: string };
        if (active && version && version !== LOADED_VERSION) setAvailable(true);
      } catch {
        // Offline or the session expired: try again on the next check.
      }
    }

    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [available]);

  if (!available || dismissed || offline) return null;
  return <UpdateNotice onRefresh={() => window.location.reload()} onDismiss={() => setDismissed(true)} />;
}

type UpdateNoticeProps = {
  onRefresh: () => void;
  onDismiss: () => void;
};

/** The note itself, without the version check, so stories can show it. */
export function UpdateNotice({ onRefresh, onDismiss }: UpdateNoticeProps) {
  return (
    <BottomNotice>
      <p className="type-small">
        <span className="text-foreground">A new version is ready.</span>{" "}
        <span className="text-muted-foreground">Refresh to get it.</span>
      </p>
      <Button size="sm" onClick={onRefresh}>
        <RotateCw strokeWidth={1.75} />
        Refresh
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onDismiss} aria-label="Not now">
        <X strokeWidth={1.75} />
      </Button>
    </BottomNotice>
  );
}
