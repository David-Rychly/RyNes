import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fail, succeed } from "../fixtures";
import { workoutDetail } from "../history-fixtures";
import { WorkoutDetail } from "./workout-detail";
import { WorkoutDetailSkeleton } from "./workout-detail-skeleton";

const meta = {
  title: "Fitness/Workout detail",
  component: WorkoutDetail,
  parameters: { layout: "padded" },
  args: { workout: workoutDetail, remove: succeed },
} satisfies Meta<typeof WorkoutDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Monday's full-body day: two records on the chest press and a note for next time. */
export const Default: Story = {};

/** No note and no records. */
export const Plain: Story = {
  args: {
    workout: {
      ...workoutDetail,
      note: "",
      exercises: workoutDetail.exercises.map((e) => ({ ...e, records: [] })),
    },
  },
};

/** Deleting fails, so it says why under the buttons. */
export const DeleteFails: Story = { args: { remove: fail } };

/** Someone who may only look gets no delete button. */
export const ReadOnly: Story = { args: { remove: undefined } };

export const Loading: Story = { render: () => <WorkoutDetailSkeleton /> };
