import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { workoutSummaries } from "../history-fixtures";
import { WorkoutHistory } from "./workout-history";
import { WorkoutHistorySkeleton } from "./workout-history-skeleton";

const meta = {
  title: "Fitness/Workout history",
  component: WorkoutHistory,
  parameters: { layout: "padded" },
  args: { page: { workouts: workoutSummaries, next: null } },
} satisfies Meta<typeof WorkoutHistory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** November and October, some with records. */
export const Default: Story = {};

/** More than one page: a link to the older ones. */
export const MoreToLoad: Story = {
  args: { page: { workouts: workoutSummaries.slice(0, 4), next: "2026-11-19T17:40:00Z" } },
};

/** An older page, with the way back to the newest. */
export const OlderPage: Story = {
  args: { page: { workouts: workoutSummaries.slice(4), next: null }, older: true },
};

/** Before the first workout. */
export const Empty: Story = { args: { page: { workouts: [], next: null } } };

export const Loading: Story = { render: () => <WorkoutHistorySkeleton /> };
