import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { movementsOf, variantsOf } from "../../lib";
import { ExerciseProgress } from "../exercise-progress";
import { exercises, machinePress, succeed } from "../fixtures";
import { pressHistory } from "../history-fixtures";
import { EditExercise } from "./edit-exercise";
import { ExerciseDetail } from "./exercise-detail";
import { ExerciseDetailSkeleton } from "./exercise-detail-skeleton";

const dumbbellPress = exercises.find((e) => e.id === "db-press")!;
const plank = exercises.find((e) => e.id === "plank")!;
const trxRow = exercises.find((e) => e.id === "trx-row")!;

const meta = {
  title: "Fitness/Exercise detail",
  component: ExerciseDetail,
  parameters: { layout: "padded" },
  args: {
    exercise: machinePress,
    variants: variantsOf(machinePress, exercises),
    progress: <ExerciseProgress sessions={[]} tracking="weight" />,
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

/** A machine with its drawings, and the same move on dumbbells and a barbell. */
export const Default: Story = {};

/** Done many times: the chart, records and history. */
export const WithProgress: Story = {
  args: {
    progress: (
      <ExerciseProgress
        sessions={pressHistory}
        tracking="weight"
        now={Date.parse("2026-12-01T12:00:00Z")}
      />
    ),
  },
};

/** Has its own video link. */
export const WithVideo: Story = {
  args: { exercise: dumbbellPress, variants: variantsOf(dumbbellPress, exercises) },
};

/** A timed bodyweight move with no other versions, seen by a guest. */
export const ViewOnly: Story = { args: { exercise: plank, variants: [], actions: undefined } };

/** No drawing fits the move: only the video link. */
export const NoDrawing: Story = {
  args: { exercise: trxRow, variants: variantsOf(trxRow, exercises) },
};

export const Loading: Story = { render: () => <ExerciseDetailSkeleton /> };
