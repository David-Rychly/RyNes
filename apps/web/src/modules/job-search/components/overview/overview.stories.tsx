import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { applications, cvs, today } from "../fixtures";
import { Overview } from "./overview";
import { OverviewSkeleton } from "./overview-skeleton";

const meta = {
  title: "Job search/Overview",
  component: Overview,
  parameters: { layout: "padded" },
  args: { applications, cvs, today },
} satisfies Meta<typeof Overview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Everything answered recently: nobody needs a nudge and nobody went silent. */
export const AllCaughtUp: Story = {
  args: { applications: applications.filter((a) => a.events.length > 0 && a.events.at(-1)!.day >= "2026-11-20") },
};

export const NoRepliesYet: Story = {
  args: { applications: applications.filter((a) => a.events.length === 0), cvs: [] },
};

export const Empty: Story = { args: { applications: [] } };

export const Loading: Story = { render: () => <OverviewSkeleton /> };
