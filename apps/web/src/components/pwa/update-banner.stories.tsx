import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { UpdateNotice } from "./update-banner";

const meta = {
  title: "App/Update banner",
  component: UpdateNotice,
  parameters: { layout: "fullscreen" },
  args: { onRefresh: fn(), onDismiss: fn() },
} satisfies Meta<typeof UpdateNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Appears once a new version is deployed while the app is open. Refresh reloads; the cross hides it until next time. */
export const Available: Story = {
  render: (args) => (
    <div className="min-h-[320px] p-4">
      <p className="type-body text-muted-foreground">Dashboard content stays behind the note.</p>
      <UpdateNotice {...args} />
    </div>
  ),
};
