import type { Task, TaskInput } from "@repo/shared/tasks";

export const blankTask = (): TaskInput => ({
  title: "",
  description: "",
  type: "other",
  assigneeId: null,
  minutes: 30,
  importance: "medium",
  difficulty: "medium",
  deadline: null,
  status: "todo",
  canDoNow: true,
});

export const toInput = (t: Task): TaskInput => ({
  title: t.title,
  description: t.description,
  type: t.type,
  assigneeId: t.assigneeId,
  minutes: t.minutes,
  importance: t.importance,
  difficulty: t.difficulty,
  deadline: t.deadline,
  status: t.status,
  canDoNow: t.canDoNow,
});
