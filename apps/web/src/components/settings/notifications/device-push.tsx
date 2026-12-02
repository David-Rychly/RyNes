import { useState } from "react";
import { BellOff, BellRing, CircleCheck } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Skeleton } from "@repo/ui/components/skeleton";
import { ErrorLine } from "@/components/form/field";
import type { DeviceState, NotificationActions } from "./types";

/** Why this device can't get notifications, when it can't. */
const CANT: Partial<Record<DeviceState, string>> = {
  unsupported: "This browser can't show notifications.",
  install:
    "On iPhone and iPad, add the app to your Home Screen first (Share, then Add to Home Screen), and turn them on from there.",
  "no-worker":
    "Notifications need the installed app's service worker, which runs in the built app only.",
  "no-server": "Notifications aren't set up on the server yet.",
  blocked:
    "Notifications are blocked for this app in the browser's settings. Allow them there, then come back.",
};

export type DevicePush = {
  state: DeviceState;
  busy: boolean;
  error: string | null;
  turnOn: () => void;
  turnOff: () => void;
};

/** This device: on or off, the switch for it, and a test to check one arrives. */
export function DevicePushView({
  device: { state, busy, error, turnOn, turnOff },
  devices,
  test,
}: {
  device: DevicePush;
  /** How many of the person's devices get notifications. */
  devices: number;
  test: NotificationActions["test"];
}) {
  const [tested, setTested] = useState<string | null>(null);
  const sendTest = async () => {
    const result = await test();
    setTested(result.ok ? "Sent. It should show up in a moment." : result.error);
  };
  const others = state === "on" ? devices - 1 : devices;

  return (
    <div className="flex flex-col gap-3">
      {state === "checking" ? (
        <Skeleton className="h-9 w-48" />
      ) : state === "on" ? (
        <p className="inline-flex items-center gap-2">
          <CircleCheck aria-hidden className="size-5 text-success" strokeWidth={1.75} />
          On for this device.
        </p>
      ) : state === "off" ? (
        <p className="text-muted-foreground">Off on this device.</p>
      ) : (
        <p className="inline-flex items-start gap-2 text-muted-foreground">
          <BellOff aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} />
          {CANT[state]}
        </p>
      )}
      {state === "on" || state === "off" ? (
        <div className="flex flex-wrap gap-2">
          {state === "off" ? (
            <Button type="button" onClick={turnOn} disabled={busy}>
              <BellRing strokeWidth={1.75} />
              Turn on for this device
            </Button>
          ) : (
            <>
              <Button type="button" variant="secondary" onClick={sendTest} disabled={busy}>
                Send a test
              </Button>
              <Button type="button" variant="ghost" onClick={turnOff} disabled={busy}>
                Turn off
              </Button>
            </>
          )}
        </div>
      ) : null}
      {tested ? (
        <p role="status" className="type-small text-muted-foreground">
          {tested}
        </p>
      ) : null}
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      {others > 0 ? (
        <p className="type-small text-subtle">
          {others === 1 ? "1 other device gets" : `${others} other devices get`} your notifications
          too.
        </p>
      ) : null}
    </div>
  );
}
