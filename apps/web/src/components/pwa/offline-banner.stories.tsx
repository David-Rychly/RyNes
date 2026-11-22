import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { OfflineNotice } from "./offline-banner";

const meta = {
  title: "App/Offline banner",
  component: OfflineNotice,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof OfflineNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pinned to the bottom of the screen while the phone has no connection; gone again once it's back. */
export const Offline: Story = {
  render: () => (
    <div className="min-h-[320px] p-4">
      <p className="type-body text-muted-foreground">Dashboard content stays behind the banner.</p>
      <OfflineNotice />
    </div>
  ),
};
