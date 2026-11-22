import type {
  Task,
  TaskInput,
  TaskPerson,
  TaskStats,
  TaskStatus,
  TaskStatusResult,
} from "@repo/shared/tasks";
import { usersService } from "../../core/users/service";
import { drizzleTasksRepository } from "./drizzle-repository";
import type { CompletionChange, TasksRepository } from "./repository";
import { computeStats, todayKey } from "./stats";

/** Something the person asked for can't be done. The message is shown to them as it is. */
export class TaskError extends Error {
  constructor(
    readonly status: 400 | 404,
    message: string,
  ) {
    super(message);
  }
}

const NOT_FOUND = "That task isn't on the list any more.";

/** Everyone tasks can go to: family accounts, not guests. */
async function listPeople(): Promise<TaskPerson[]> {
  const users = await usersService.list();
  return users.filter((u) => u.role !== "guest").map(({ id, name }) => ({ id, name }));
}

/** What moving a task from `from` to `to` does to its finish time and to the completion log. */
function completionFor(
  from: Pick<Task, "status" | "completedAt" | "completedById"> | undefined,
  to: TaskStatus,
  userId: string,
  now: Date,
): { completedAt: Date | null; completedBy: string | null; change: CompletionChange } {
  const wasDone = from?.status === "done";
  if (to === "done" && wasDone) {
    return {
      completedAt: from.completedAt ? new Date(from.completedAt) : now,
      completedBy: from.completedById,
      change: null,
    };
  }
  if (to === "done") return { completedAt: now, completedBy: userId, change: { add: { by: userId, at: now } } };
  return { completedAt: null, completedBy: null, change: wasDone ? "remove" : null };
}

export function createTasksService(repo: TasksRepository, people: () => Promise<TaskPerson[]> = listPeople) {
  async function checkAssignee(assigneeId: string | null) {
    if (assigneeId === null) return;
    if (!(await people()).some((p) => p.id === assigneeId)) {
      throw new TaskError(400, "That person can't take tasks. Pick someone else or anyone.");
    }
  }

  return {
    list(): Promise<Task[]> {
      return repo.list();
    },

    people,

    async stats(now = new Date()): Promise<TaskStats> {
      const [rows, everyone] = await Promise.all([repo.dailyCompletions(), people()]);
      const today = todayKey(now);
      return {
        household: computeStats(rows, today),
        byPerson: Object.fromEntries(everyone.map((p) => [p.id, computeStats(rows, today, p.id)])),
      };
    },

    async create(input: TaskInput, userId: string, now = new Date()): Promise<Task> {
      await checkAssignee(input.assigneeId);
      const { change, ...finish } = completionFor(undefined, input.status, userId, now);
      return repo.create({ ...input, ...finish, createdBy: userId }, change);
    },

    async update(id: string, input: TaskInput, userId: string, now = new Date()): Promise<Task> {
      const current = await repo.find(id);
      if (!current) throw new TaskError(404, NOT_FOUND);
      // Someone who was removed can stay on an old task; only a new choice must be a current person.
      if (input.assigneeId !== current.assigneeId) await checkAssignee(input.assigneeId);
      const { change, ...finish } = completionFor(current, input.status, userId, now);
      const task = await repo.update(id, { ...input, ...finish }, change);
      if (!task) throw new TaskError(404, NOT_FOUND);
      return task;
    },

    /** Ticks a task off, starts it or puts it back. Says when this kept the household's streak going today. */
    async setStatus(id: string, status: TaskStatus, userId: string, now = new Date()): Promise<TaskStatusResult> {
      const current = await repo.find(id);
      if (!current) throw new TaskError(404, NOT_FOUND);
      const { change, ...finish } = completionFor(current, status, userId, now);
      const task = await repo.update(id, { status, ...finish }, change);
      if (!task) throw new TaskError(404, NOT_FOUND);

      let streakKept: number | null = null;
      if (change && change !== "remove") {
        const household = computeStats(await repo.dailyCompletions(), todayKey(now));
        if (household.days.at(-1)?.done === 1) streakKept = household.streak;
      }
      return { task, streakKept };
    },

    async remove(id: string): Promise<void> {
      if (!(await repo.remove(id))) throw new TaskError(404, NOT_FOUND);
    },
  };
}

export const tasksService = createTasksService(drizzleTasksRepository);
