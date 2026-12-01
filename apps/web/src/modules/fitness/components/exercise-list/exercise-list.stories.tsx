import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { exercises } from "../fixtures";
import { ExerciseList } from "./exercise-list";
import { ExerciseListSkeleton } from "./exercise-list-skeleton";

const meta = {
  title: "Fitness/Exercise list",
  component: ExerciseList,
  parameters: { layout: "padded" },
  args: { exercises, onAdd: () => {} },
} satisfies Meta<typeof ExerciseList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Shoulders: Story = { args: { initialArea: "shoulders" } };

export const ViewOnly: Story = { args: { onAdd: undefined } };

export const NothingMatches: Story = { args: { initialArea: "legs" } };

export const Empty: Story = { args: { exercises: [] } };

export const Loading: Story = { render: () => <ExerciseListSkeleton /> };
