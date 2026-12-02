import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import type { NotificationSettings } from "@repo/shared/notifications";
import {
  NotificationsCardSkeleton,
  NotificationsCardView,
  type DevicePush,
  type NotificationActions,
} from ".";

const meta = {
  title: "App/Notifications",
  component: NotificationsCardView,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof NotificationsCardView>;

export default meta;
type Story = StoryObj<typeof meta>;

const ok = async () => ({ ok: true as const });
const actions: NotificationActions = { save: ok, remove: ok, setKind: ok, test: ok };
const settings: NotificationSettings = {
  publicKey: "key",
  devices: 2,
  kinds: [{ kind: "fitness.restOver", enabled: true }],
};
const device = (state: DevicePush["state"], extra: Partial<DevicePush> = {}): DevicePush => ({
  state,
  busy: false,
  error: null,
  turnOn: fn(),
  turnOff: fn(),
  ...extra,
});

/** On for this phone and one other device, with a test to send. */
export const On: Story = { args: { settings, device: device("on"), actions } };

/** Not turned on here yet. */
export const Off: Story = {
  args: { settings: { ...settings, devices: 0 }, device: device("off"), actions },
};

/** A kind turned off: it goes to none of the person's devices. */
export const KindOff: Story = {
  args: {
    settings: { ...settings, kinds: [{ kind: "fitness.restOver", enabled: false }] },
    device: device("on"),
    actions,
  },
};

/** Turning on failed on the server. */
export const Failed: Story = {
  args: {
    settings,
    device: device("off", { error: "Couldn't reach the server. Try again in a moment." }),
    actions,
  },
};

/** Safari on an iPhone, before the app is on the Home Screen. */
export const NeedsInstall: Story = { args: { settings, device: device("install"), actions } };

/** Blocked in the browser's settings. */
export const Blocked: Story = { args: { settings, device: device("blocked"), actions } };

/** The server has no VAPID keys yet. */
export const NoServer: Story = {
  args: { settings: { ...settings, publicKey: null }, device: device("no-server"), actions },
};

export const Loading: Story = {
  args: { settings, device: device("checking"), actions },
  render: () => <NotificationsCardSkeleton />,
};
