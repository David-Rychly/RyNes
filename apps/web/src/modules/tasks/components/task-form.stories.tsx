import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { blankTask, toInput } from "../lib";
import { people, tasks } from "./fixtures";
import { TaskFormView, type TaskDraft } from "./task-form";

const meta = {
  title: "Home tasks/Task form",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dialog contents need an open dialog around them. */
function Open({ children }: { children: ReactNode }) {
  return (
    <Dialog open>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">{children}</DialogContent>
    </Dialog>
  );
}

const draftOf = (input = blankTask()): TaskDraft => ({ ...input, minutes: String(input.minutes) });

/** Holds the draft, so the fields can be tried out. */
function Form({
  initial,
  isEditing = false,
  error = null,
  pending = false,
  confirmDelete = false,
}: {
  initial: TaskDraft;
  isEditing?: boolean;
  error?: string | null;
  pending?: boolean;
  confirmDelete?: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  return (
    <Open>
      <TaskFormView
        draft={draft}
        onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
        people={people}
        isEditing={isEditing}
        error={error}
        pending={pending}
        confirmDelete={confirmDelete}
        onDelete={() => {}}
        onCancel={() => {}}
      />
    </Open>
  );
}

const fridge = draftOf(toInput(tasks[3]!));
const tap = draftOf(toInput(tasks[1]!));

export const New: Story = { render: () => <Form initial={draftOf()} /> };

export const Edit: Story = { render: () => <Form initial={tap} isEditing /> };

export const NoTitle: Story = {
  name: "Invalid · no title",
  render: () => <Form initial={draftOf()} error="Give the task a name." />,
};

export const Saving: Story = { render: () => <Form initial={fridge} isEditing pending /> };

export const ServerError: Story = {
  name: "Error · couldn't save",
  render: () => <Form initial={fridge} isEditing error="Couldn't reach the server. Try again in a moment." />,
};

export const ConfirmDelete: Story = {
  name: "Confirm delete",
  render: () => <Form initial={tap} isEditing confirmDelete />,
};
