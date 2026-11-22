import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SkeletonCard } from "@repo/ui/components/skeleton";
import { doneTasks, doneTodayStats, householdStats, noStreakStats, storyToday, tasks } from "./fixtures";
import { TasksCard } from "./tasks-card";

const meta = {
  title: "Home tasks/Dashboard card",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="grid max-w-sm grid-cols-1">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <TasksCard tasks={tasks} stats={householdStats} today={storyToday} /> };

export const TodayDone: Story = {
  name: "Today done",
  render: () => <TasksCard tasks={tasks} stats={doneTodayStats} today={storyToday} />,
};

export const AllDone: Story = {
  name: "All done",
  render: () => <TasksCard tasks={doneTasks} stats={doneTodayStats} today={storyToday} />,
};

export const Empty: Story = {
  name: "Empty · no tasks yet",
  render: () => <TasksCard tasks={[]} stats={noStreakStats} today={storyToday} />,
};

export const Loading: Story = { render: () => <SkeletonCard rows={3} /> };
