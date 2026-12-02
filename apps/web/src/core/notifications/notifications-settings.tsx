import { NotificationsCard, type NotificationActions } from "@/components/settings/notifications";
import {
  removeSubscription,
  saveSubscription,
  sendTestNotification,
  setNotificationKind,
} from "./actions";
import { fetchNotificationSettings } from "./api";

const ACTIONS: NotificationActions = {
  save: saveSubscription,
  remove: removeSubscription,
  setKind: setNotificationKind,
  test: sendTestNotification,
};

/** The Settings card for notifications, with the person's settings loaded. Goes inside a Suspense boundary. */
export async function NotificationsSettings() {
  const settings = await fetchNotificationSettings();
  return <NotificationsCard settings={settings} actions={ACTIONS} />;
}
