import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { ErrorState } from "@repo/ui/components/error-state";
import { doneTasks, people, storyToday, tasks } from "./fixtures";
import { TaskList, TaskListSkeleton } from "./task-list";

const meta = {
  title: "Home tasks/Task list",
  component: TaskList,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-5xl">{Story()}</div>],
  args: {
    tasks,
    people,
    today: storyToday,
    canEdit: true,
    onToggle: () => {},
    onEdit: () => {},
    onAdd: () => {},
  },
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Done: Story = { args: { initialFilter: "done" } };

export const All: Story = { args: { initialFilter: "all" } };

export const Saving: Story = { name: "Saving a tick", args: { pendingIds: ["t4"] } };

export const Guest: Story = { name: "Guest · read only", args: { canEdit: false } };

export const NoTasks: Story = { name: "Empty · no tasks yet", args: { tasks: [] } };

export const AllDone: Story = { name: "Empty · all done", args: { tasks: doneTasks } };

export const NothingDone: Story = {
  name: "Empty · nothing finished",
  args: { tasks: tasks.filter((t) => t.status !== "done"), initialFilter: "done" },
};

export const Loading: Story = { render: () => <TaskListSkeleton /> };

export const Failed: Story = {
  name: "Error",
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Tasks</CardTitle>
      </CardHeader>
      <ErrorState title="Couldn't load tasks" onRetry={() => {}} />
    </Card>
  ),
};
