import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FetchNowView } from "./fetch-now";

const meta = {
  title: "Fuel/Fetch now",
  component: FetchNowView,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-xl justify-end">{Story()}</div>],
} satisfies Meta<typeof FetchNowView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = { args: { state: { status: "idle" }, pending: false } };

export const Fetching: Story = { args: { state: { status: "idle" }, pending: true } };

export const Done: Story = {
  args: { state: { status: "done", saved: 5, at: "2026-11-21T06:00:04Z" }, pending: false },
};

export const Failed: Story = {
  args: {
    state: {
      status: "failed",
      error:
        "mbenzin.cz showed its browser check instead of https://www.mbenzin.cz/stanice/900018. Request an access key at https://www.mbenzin.cz/klic.",
    },
    pending: false,
  },
};
