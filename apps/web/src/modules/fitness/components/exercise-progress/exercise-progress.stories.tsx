import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pressHistory, pullUpHistory } from "../history-fixtures";
import { ExerciseProgress } from "./exercise-progress";

const meta = {
  title: "Fitness/Exercise progress",
  component: ExerciseProgress,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="flex max-w-md flex-col gap-stack">
        <Story />
      </div>
    ),
  ],
  args: { sessions: pressHistory, tracking: "weight", now: Date.parse("2026-12-01T12:00:00Z") },
} satisfies Meta<typeof ExerciseProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The overhead press since September: a rising line, the records and the last five times. */
export const Default: Story = {};

/** Pull-ups: reps, then the first time with added weight. */
export const Bodyweight: Story = { args: { sessions: pullUpHistory, tracking: "bodyweight" } };

/** Done once: a single point. */
export const OnceOnly: Story = { args: { sessions: pressHistory.slice(-1) } };

/** Never done yet. */
export const Empty: Story = { args: { sessions: [] } };
