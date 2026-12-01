import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { exercises } from "../fixtures";
import { ExercisePicker } from "./exercise-picker";

const meta = {
  title: "Fitness/Exercise picker",
  component: ExercisePicker,
  args: { open: true, onOpenChange: fn(), exercises, onPick: fn() },
} satisfies Meta<typeof ExercisePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every exercise by body part; tap several, then add them together. */
export const Default: Story = {};

/** The family hasn't added any exercises. */
export const Empty: Story = { args: { exercises: [] } };
