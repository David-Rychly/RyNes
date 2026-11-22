import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { people, storyToday, tasks } from "./fixtures";
import { TasksBoard, TasksBoardSkeleton, type TaskActions } from "./tasks-board";

const meta = {
  title: "Home tasks/Board",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-2">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

// Pretend server: answers after a moment, so ticking off shows the saving state.
const actions: TaskActions = {
  save: async () => (await wait(), { status: "done" }),
  setStatus: async () => (await wait(), { status: "done", streakKept: 5 }),
  remove: async () => (await wait(), { status: "done" }),
};

const failing: TaskActions = {
  save: async () => (await wait(), { status: "failed", error: "Couldn't reach the server. Try again in a moment." }),
  setStatus: async () => (await wait(), { status: "failed", error: "Couldn't reach the server. Try again in a moment." }),
  remove: async () => (await wait(), { status: "failed", error: "That task isn't on the list any more." }),
};

/** Tick off, edit, add and pick: everything works against a pretend server. */
export const Default: Story = {
  render: () => <TasksBoard tasks={tasks} people={people} today={storyToday} canEdit actions={actions} />,
};

export const ServerDown: Story = {
  name: "Error · server down",
  render: () => <TasksBoard tasks={tasks} people={people} today={storyToday} canEdit actions={failing} />,
};

export const Loading: Story = { render: () => <TasksBoardSkeleton /> };
