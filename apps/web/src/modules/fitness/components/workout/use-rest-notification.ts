"use client";

import { useEffect, useRef } from "react";
import { nextSetLine, type WorkoutDraft } from "../../lib";
import type { WorkoutActions } from "./workout-screen";

export const REST_TAG = "fitness-rest";
/** Quick taps on −15 and +15 become one request. */
const SETTLE_MS = 700;
/** A rest this close to its end is left to the app's own beep. */
const TOO_SOON_MS = 3000;

/**
 * Keeps a "rest's over" push on its way for the running rest, so the phone tells the person even when it's
 * locked or the app is in the background. A changed rest replaces it, a skipped one cancels it.
 */
export function useRestNotification(draft: WorkoutDraft, notify: WorkoutActions["notify"]) {
  const line = useRef("");
  const pending = useRef(false);
  useEffect(() => {
    line.current = nextSetLine(draft);
  });

  const { restUntil } = draft;
  useEffect(() => {
    if (!notify) return;
    const timer = setTimeout(() => {
      const coming = restUntil !== null && restUntil - Date.now() > TOO_SOON_MS;
      // Nothing to cancel when nothing was sent, as when a workout opens without a rest running.
      if (!coming && !pending.current) return;
      pending.current = coming;
      const notification = coming
        ? {
            kind: "fitness.restOver" as const,
            at: new Date(restUntil).toISOString(),
            title: "Rest's over",
            body: line.current,
            url: "/fitness/workout",
          }
        : null;
      // No signal at the gym: the app still beeps while it's open.
      notify(REST_TAG, notification).catch(() => {});
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [restUntil, notify]);
}
