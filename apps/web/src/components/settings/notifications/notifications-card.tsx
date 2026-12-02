"use client";

import type { NotificationSettings } from "@repo/shared/notifications";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { DevicePushView, type DevicePush } from "./device-push";
import { KindList } from "./kind-list";
import type { NotificationActions } from "./types";
import { useDevicePush } from "./use-device-push";

/** Notifications: turning them on for this device, and which ones to get. */
export function NotificationsCard({
  settings,
  actions,
}: {
  settings: NotificationSettings;
  actions: NotificationActions;
}) {
  const device = useDevicePush(settings.publicKey, actions);
  return <NotificationsCardView settings={settings} device={device} actions={actions} />;
}

/** The card with this device's state passed in, so stories can show each one. */
export function NotificationsCardView({
  settings,
  device,
  actions,
}: {
  settings: NotificationSettings;
  device: DevicePush;
  actions: NotificationActions;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>A nudge from the app, even when it&apos;s closed.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <section aria-labelledby="notify-device" className="flex flex-col gap-3">
          <h3 id="notify-device" className="type-label text-muted-foreground">
            This device
          </h3>
          <DevicePushView device={device} devices={settings.devices} test={actions.test} />
        </section>
        <section aria-labelledby="notify-kinds" className="flex flex-col gap-3">
          <h3 id="notify-kinds" className="type-label text-muted-foreground">
            What to send
          </h3>
          <KindList kinds={settings.kinds} setKind={actions.setKind} />
        </section>
      </CardContent>
    </Card>
  );
}
