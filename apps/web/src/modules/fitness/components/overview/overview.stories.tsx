import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { overview } from "../history-fixtures";
import { Overview } from "./overview";
import { OverviewSkeleton } from "./overview-skeleton";

const meta = {
  title: "Fitness/Overview",
  component: Overview,
  parameters: { layout: "padded" },
  args: { overview },
} satisfies Meta<typeof Overview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One workout so far this week, and the last three with their records. */
export const Default: Story = {};

/** A new week: nothing yet since Monday. */
export const NewWeek: Story = {
  args: { overview: { ...overview, week: { workouts: 0, minutes: 0, volumeKg: 0 } } },
};

/** Before the first workout. */
export const Empty: Story = {
  args: { overview: { week: { workouts: 0, minutes: 0, volumeKg: 0 }, recent: [] } },
};

export const Loading: Story = { render: () => <OverviewSkeleton /> };
