import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import type { TaskActionResult } from "../../actions";
import { people, tasks } from "../fixtures";
import { TaskForm } from ".";

const meta = {
  title: "Home tasks/Task form",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const done = async (): Promise<TaskActionResult> => ({ status: "done" });
const fails = async (): Promise<TaskActionResult> => ({
  status: "failed",
  error: "Couldn't reach the server. Try again in a moment.",
});
const never = () => new Promise<TaskActionResult>(() => {});

/** The form in an open dialog. `task` null adds one. */
function Form({ task = null, onSave = done }: { task?: (typeof tasks)[number] | null; onSave?: () => Promise<TaskActionResult> }) {
  return (
    <Open>
      <TaskForm task={task} people={people} onSave={onSave} onDelete={done} onDone={() => {}} />
    </Open>
  );
}

function Open({ children }: { children: ReactNode }) {
  return (
    <Dialog open>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">{children}</DialogContent>
    </Dialog>
  );
}

const body = () => within(document.body);
const save = () => userEvent.click(body().getByRole("button", { name: "Save task" }));
const tap = tasks[1]!;
const fridge = tasks[3]!;

export const New: Story = { render: () => <Form /> };

export const Edit: Story = { render: () => <Form task={tap} /> };

export const Invalid: Story = {
  name: "Invalid · no title or time",
  render: () => <Form />,
  play: async () => {
    await userEvent.clear(body().getByLabelText("Time estimate"));
    await save();
    await expect(await body().findByText("Give the task a name.")).toBeVisible();
    await expect(body().getByText("Add a time estimate in minutes.")).toBeVisible();
  },
};

export const Saving: Story = {
  render: () => <Form task={fridge} onSave={never} />,
  play: async () => {
    await save();
    await expect(await body().findByRole("button", { name: "Saving…" })).toBeDisabled();
  },
};

export const ServerError: Story = {
  name: "Error · couldn't save",
  render: () => <Form task={fridge} onSave={fails} />,
  play: async () => {
    await save();
    await expect(await body().findByRole("alert")).toHaveTextContent("Couldn't reach the server");
  },
};

export const ConfirmDelete: Story = {
  name: "Confirm delete",
  render: () => <Form task={tap} />,
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Delete task" }));
    await expect(await body().findByRole("button", { name: "Yes, delete it" })).toBeVisible();
  },
};
