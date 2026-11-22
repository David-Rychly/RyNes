import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { people, storyToday, tasks } from "./fixtures";
import { TaskPicker, TaskPickerSkeleton } from "./task-picker";

const meta = {
  title: "Home tasks/Picker",
  component: TaskPicker,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
  args: { tasks, people, today: storyToday, canEdit: true, onStart: () => {} },
} satisfies Meta<typeof TaskPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Before picking. Press Pick for me to draw from the example tasks. */
export const Idle: Story = {};

export const Suggestion: Story = { name: "Suggestion", args: { initialPickedId: "t2" } };

export const SuggestionStarted: Story = {
  name: "Suggestion · already started",
  args: { initialPickedId: "t3" },
};

export const Guest: Story = {
  name: "Guest · can't start it",
  args: { initialPickedId: "t4", canEdit: false },
};

/** Every task is done or waiting, so Pick for me says nothing fits. */
export const NothingToPick: Story = {
  name: "Nothing to pick",
  args: { tasks: tasks.filter((t) => t.status === "done" || !t.canDoNow) },
};

export const Loading: Story = { render: () => <TaskPickerSkeleton /> };
