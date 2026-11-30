import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { movementsOf, variantsOf } from "../../lib";
import { exercises, machinePress, succeed } from "../fixtures";
import { EditExercise } from "./edit-exercise";
import { ExerciseDetail } from "./exercise-detail";
import { ExerciseDetailSkeleton } from "./exercise-detail-skeleton";

const dumbbellPress = exercises.find((e) => e.id === "db-press")!;
const plank = exercises.find((e) => e.id === "plank")!;

const meta = {
  title: "Fitness/Exercise detail",
  component: ExerciseDetail,
  parameters: { layout: "padded" },
  args: {
    exercise: machinePress,
    variants: variantsOf(machinePress, exercises),
    actions: (
      <EditExercise
        exercise={machinePress}
        movements={movementsOf(exercises)}
        actions={{ save: succeed, remove: succeed }}
      />
    ),
  },
} satisfies Meta<typeof ExerciseDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A machine with the same move on dumbbells and a barbell. */
export const Default: Story = {};

/** Has its own video link. */
export const WithVideo: Story = {
  args: { exercise: dumbbellPress, variants: variantsOf(dumbbellPress, exercises) },
};

/** A timed bodyweight move with no other versions, seen by a guest. */
export const ViewOnly: Story = { args: { exercise: plank, variants: [], actions: undefined } };

export const Loading: Story = { render: () => <ExerciseDetailSkeleton /> };
