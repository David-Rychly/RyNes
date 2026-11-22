"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Task, TaskInput, TaskPerson, TaskStatus } from "@repo/shared/tasks";
import { toast, Toaster } from "@repo/ui/components/sonner";
import type { StatusActionResult, TaskActionResult } from "../actions";
import { TaskDialog } from "./task-form";
import { TaskList, TaskListSkeleton } from "./task-list";
import { TaskPicker, TaskPickerSkeleton } from "./task-picker";

export type TaskActions = {
  save: (id: string | null, input: TaskInput) => Promise<TaskActionResult>;
  setStatus: (id: string, status: TaskStatus) => Promise<StatusActionResult>;
  remove: (id: string) => Promise<TaskActionResult>;
};

/**
 * The picker and the list, sharing one set of tasks. Ticking off shows at once; the server's answer then refreshes
 * the page, streak included. Renders two grid items, so the page places them next to the streak.
 */
export function TasksBoard({
  tasks,
  people,
  today,
  canEdit,
  actions,
}: {
  tasks: Task[];
  people: TaskPerson[];
  today: string;
  canEdit: boolean;
  actions: TaskActions;
}) {
  const [shown, setShownStatus] = useOptimistic(tasks, (state, change: { id: string; status: TaskStatus }) =>
    state.map((t) =>
      t.id === change.id
        ? { ...t, status: change.status, completedAt: change.status === "done" ? new Date().toISOString() : null }
        : t,
    ),
  );
  const [pendingIds, addPending] = useOptimistic<string[], string>([], (ids, id) => [...ids, id]);
  const [, startTransition] = useTransition();
  const [dialog, setDialog] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null });

  function changeStatus(task: Task, status: TaskStatus) {
    startTransition(async () => {
      setShownStatus({ id: task.id, status });
      addPending(task.id);
      const result = await actions.setStatus(task.id, status);
      if (result.status === "failed") toast.error(result.error);
      else if (status === "done")
        toast.success(
          result.streakKept ? `Streak kept: ${result.streakKept} days in a row` : "Done. Another one off the list.",
        );
      else if (status === "doing") toast(`Started: ${task.title}`);
    });
  }

  return (
    <>
      <TaskPicker
        tasks={shown}
        people={people}
        today={today}
        canEdit={canEdit}
        onStart={(t) => changeStatus(t, "doing")}
        className="lg:col-span-2"
      />
      <TaskList
        tasks={shown}
        people={people}
        today={today}
        canEdit={canEdit}
        pendingIds={pendingIds}
        onToggle={(t) => changeStatus(t, t.status === "done" ? "todo" : "done")}
        onEdit={(task) => setDialog({ open: true, task })}
        onAdd={() => setDialog({ open: true, task: null })}
        className="lg:col-span-3"
      />
      <TaskDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        task={dialog.task}
        people={people}
        onSave={async (id, input) => {
          const result = await actions.save(id, input);
          if (result.status === "done") toast.success(id ? "Task saved" : "Task added");
          return result;
        }}
        onDelete={async (id) => {
          const result = await actions.remove(id);
          if (result.status === "done") toast("Task deleted");
          return result;
        }}
      />
      <Toaster />
    </>
  );
}

/** The board's two grid items while tasks load. */
export function TasksBoardSkeleton() {
  return (
    <>
      <TaskPickerSkeleton className="lg:col-span-2" />
      <TaskListSkeleton className="lg:col-span-3" />
    </>
  );
}
