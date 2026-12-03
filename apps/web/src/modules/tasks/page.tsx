import { Suspense } from "react";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { deleteTask, saveTask, setTaskStatus } from "./actions";
import { fetchTaskPeople, fetchTaskStats, fetchTasks } from "./api";
import { TaskProgress, TaskProgressSkeleton } from "./components/task-progress";
import { TasksBoard, TasksBoardSkeleton } from "./components/tasks-board";
import { todayKey } from "./lib";
import { tasksModule } from "./module";

export const metadata = { title: `${tasksModule.name} · Family App` };

// Not cached: every visit shows the latest list and streak. Server actions refresh both after a change.

async function Progress() {
  const [stats, people] = await Promise.all([fetchTaskStats(), fetchTaskPeople()]);
  return <TaskProgress stats={stats} people={people} />;
}

async function Board() {
  const [tasks, people, user] = await Promise.all([fetchTasks(), fetchTaskPeople(), getCurrentUser()]);
  return (
    <TasksBoard
      tasks={tasks}
      people={people}
      today={todayKey(new Date())}
      canEdit={user.role !== "guest"}
      actions={{ save: saveTask, setStatus: setTaskStatus, remove: deleteTask }}
    />
  );
}

export default function TasksPage() {
  const Icon = tasksModule.icon;

  return (
    <section className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <span className="grid size-13 place-items-center rounded-md bg-primary-soft text-primary-strong">
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <h1 className="type-h1">{tasksModule.name}</h1>
      </div>

      {/* Streak in the first column, the picker beside it, the list below both. */}
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-3">
        <CardBoundary label="Streak" title="Couldn't load the streak">
          <Suspense fallback={<TaskProgressSkeleton />}>
            <Progress />
          </Suspense>
        </CardBoundary>
        <CardBoundary label="Tasks" title="Couldn't load tasks" className="lg:col-span-2">
          <Suspense fallback={<TasksBoardSkeleton />}>
            <Board />
          </Suspense>
        </CardBoundary>
      </div>
    </section>
  );
}
