import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { startWorkout, swapLiveExercise, toggleDone, type WorkoutDraft } from "../../lib";
import { created, exercises, fail, fullBody, lastSets } from "../fixtures";
import { PlatesSheet } from "./plates-sheet";
import { RestSheet } from "./rest-sheet";
import { SwapSheet } from "./swap-sheet";
import { WorkoutScreen } from "./workout-screen";
import { WorkoutSkeleton } from "./workout-skeleton";

const started = new Date(Date.now() - 23 * 60 * 1000);
const fresh = startWorkout(fullBody, lastSets, started);
const [chest, row, press] = fresh.exercises;

/** Halfway: the chest press done, a set of rows ticked, and the shoulder press swapped for dumbbells. */
const halfway: WorkoutDraft = (() => {
  let d = fresh;
  for (const i of [0, 1, 2, 3]) d = toggleDone(d, chest!.key, i, Date.now());
  d = toggleDone(d, row!.key, 0, Date.now());
  d = swapLiveExercise(
    d,
    press!.key,
    exercises.find((e) => e.id === "db-press")!,
    lastSets,
  );
  return { ...d, restUntil: Date.now() + 75 * 1000, restLength: 120 * 1000 };
})();

const meta = {
  title: "Fitness/Workout",
  component: WorkoutScreen,
  parameters: { layout: "padded" },
  args: {
    userId: "david",
    template: fullBody,
    last: lastSets,
    exercises,
    actions: { save: created, updateTemplate: created },
    persist: false,
    initial: fresh,
  },
} satisfies Meta<typeof WorkoutScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Just started from a template: every set filled in with last time's numbers, shown beside them. */
export const Started: Story = {};

/** Halfway, resting after a set, with one exercise swapped. The row and the press are a superset. */
export const Resting: Story = { args: { initial: halfway } };

/** An empty workout, before any exercise is added. */
export const Empty: Story = { args: { template: null, initial: startWorkout(null, {}, started) } };

/** Finishing after changes, so it offers to update the template. */
export const Finish: Story = { args: { initial: halfway, initialStage: "finish" } };

/** Finishing without a single set ticked. */
export const FinishNothingDone: Story = { args: { initialStage: "finish" } };

/** Saving fails (no signal), so the workout stays on the phone. */
export const SaveFails: Story = {
  args: { initial: halfway, initialStage: "finish", actions: { save: fail, updateTemplate: fail } },
};

/** The swap sheet for the machine shoulder press: dumbbells and barbell first, then other shoulder moves. */
export const Swap: Story = {
  render: () => (
    <SwapSheet
      current={exercises.find((e) => e.id === "machine-press")!}
      exercises={exercises}
      last={lastSets}
      onPick={fn()}
      onClose={fn()}
    />
  ),
};

/** Plates for a barbell press: a warm-up on the bare bar, one weight the plates can't make exactly. */
export const Plates: Story = {
  render: () => (
    <PlatesSheet name="Overhead press" weights={[20, 40, 50, 50, 51]} open onOpenChange={fn()} />
  ),
};

/** Changing how long to rest after each set of one exercise, mid-workout. */
export const RestTime: Story = {
  render: () => <RestSheet name="Chest press" value={90} open onOpenChange={fn()} onPick={fn()} />,
};

export const Loading: Story = { render: () => <WorkoutSkeleton /> };
