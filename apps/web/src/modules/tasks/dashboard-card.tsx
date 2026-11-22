import type { DashboardCard } from "../types";
import { fetchTaskStats, fetchTasks } from "./api";
import { TasksCard } from "./components/tasks-card";
import { todayKey } from "./lib";
import { tasksModule } from "./module";

// Fetches its own data; the dashboard wraps it in a CardSlot so it loads and fails on its own.
async function TasksDashboardCard() {
  const [tasks, stats] = await Promise.all([fetchTasks(), fetchTaskStats()]);
  return <TasksCard tasks={tasks} stats={stats.household} today={todayKey(new Date())} />;
}

export const tasksDashboardCard: DashboardCard = {
  module: tasksModule,
  Card: TasksDashboardCard,
  skeletonRows: 3,
};
