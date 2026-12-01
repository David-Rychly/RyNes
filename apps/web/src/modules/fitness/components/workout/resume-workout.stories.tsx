import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { startWorkout, toggleDone, workoutKey } from "../../lib";
import { fullBody, lastSets } from "../fixtures";
import { ResumeWorkout } from "./resume-workout";

const running = (() => {
  const d = startWorkout(fullBody, lastSets, new Date(Date.now() - 31 * 60 * 1000));
  return [0, 1, 2].reduce((acc, i) => toggleDone(acc, d.exercises[0]!.key, i, Date.now()), d);
})();

const meta = {
  title: "Fitness/Resume workout",
  component: ResumeWorkout,
  parameters: { layout: "padded" },
  args: { userId: "story-david" },
} satisfies Meta<typeof ResumeWorkout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A workout is running on this phone, so the Fitness page offers to go back to it. */
export const Running: Story = {
  beforeEach: () => {
    localStorage.setItem(workoutKey("story-david"), JSON.stringify(running));
    return () => localStorage.removeItem(workoutKey("story-david"));
  },
};

/** No workout running: it shows nothing. */
export const NoneRunning: Story = { args: { userId: "story-nobody" } };
