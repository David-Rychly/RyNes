import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { movementsOf, toExerciseDraft } from "../../lib";
import { exercises, fail, machinePress, succeed } from "../fixtures";
import { ExerciseForm } from "./exercise-form";
import { ExerciseFormView } from "./exercise-form-view";

const movements = movementsOf(exercises);
const actions = { save: succeed, remove: succeed };

const meta = {
  title: "Fitness/Exercise form",
  component: ExerciseForm,
  decorators: [
    (Story) => (
      <Dialog open>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
          {Story()}
        </DialogContent>
      </Dialog>
    ),
  ],
  args: { exercise: null, bodyPart: "shoulders", movements, actions, onDone: () => {} },
} satisfies Meta<typeof ExerciseForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};

export const Edit: Story = { args: { exercise: machinePress } };

export const ServerDown: Story = {
  name: "Error · server down",
  args: { exercise: machinePress, actions: { save: fail, remove: fail } },
};

const view = {
  draft: toExerciseDraft(machinePress),
  movements,
  onChange: () => {},
  isEditing: true,
  error: null,
  pending: false,
};

export const Invalid: Story = {
  render: () => (
    <ExerciseFormView
      {...view}
      draft={{ ...view.draft, videoUrl: "youtube.com/watch" }}
      error="Use a full link starting with https://."
    />
  ),
};

export const ConfirmRemove: Story = {
  render: () => <ExerciseFormView {...view} confirmRemove />,
};

export const Saving: Story = { render: () => <ExerciseFormView {...view} pending /> };
