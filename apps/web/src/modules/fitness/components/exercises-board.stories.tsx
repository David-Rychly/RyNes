import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExercisesBoard } from "./exercises-board";
import { exercises, succeed } from "./fixtures";

const meta = {
  title: "Fitness/Exercises board",
  component: ExercisesBoard,
  parameters: { layout: "padded" },
  args: { exercises, canEdit: true, actions: { save: succeed, remove: succeed } },
} satisfies Meta<typeof ExercisesBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Add an exercise against a pretend server. */
export const Default: Story = {};

export const ViewOnly: Story = { args: { canEdit: false } };
