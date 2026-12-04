import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { movementsOf, type ActionResult } from "../../lib";
import { exercises, fail, machinePress, succeed } from "../fixtures";
import { ExerciseForm } from "./exercise-form";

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
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Save exercise" }));
    await expect(await body().findByRole("alert")).toBeVisible();
  },
};

const body = () => within(document.body);
const never = () => new Promise<ActionResult>(() => {});

export const Invalid: Story = {
  name: "Invalid · no name, bad link",
  play: async () => {
    await userEvent.type(body().getByLabelText(/video link/i), "youtube.com/watch");
    await userEvent.click(body().getByRole("button", { name: "Add exercise" }));
    await expect(await body().findByText("Give the exercise a name.")).toBeVisible();
    await expect(body().getByText("Use a full link starting with https://.")).toBeVisible();
  },
};

export const ConfirmRemove: Story = {
  args: { exercise: machinePress },
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Remove" }));
    await expect(await body().findByRole("button", { name: "Yes, remove it" })).toBeVisible();
  },
};

export const Saving: Story = {
  args: { exercise: machinePress, actions: { save: never, remove: never } },
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Save exercise" }));
    await expect(await body().findByRole("button", { name: "Saving…" })).toBeDisabled();
  },
};
