import { asc, eq, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { Task } from "@repo/shared/tasks";
import { getDb } from "../../core/db";
import type { CompletionChange, TasksRepository } from "./repository";
import { tasksCompletions, tasksItems } from "./schema";

type Row = typeof tasksItems.$inferSelect;
type Tx = Parameters<Parameters<PostgresJsDatabase["transaction"]>[0]>[0];

function toTask(row: Row): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    assigneeId: row.assigneeId,
    minutes: row.minutes,
    importance: row.importance,
    difficulty: row.difficulty,
    deadline: row.deadline,
    status: row.status,
    canDoNow: row.canDoNow,
    completedAt: row.completedAt?.toISOString() ?? null,
    completedById: row.completedBy,
    createdAt: row.createdAt.toISOString(),
  };
}

// Ids come from the URL; a malformed one would make Postgres throw instead of finding nothing.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function applyCompletion(tx: Tx, row: Row, change: CompletionChange) {
  if (change === "remove") {
    await tx.delete(tasksCompletions).where(eq(tasksCompletions.taskId, row.id));
  } else if (change) {
    await tx.insert(tasksCompletions).values({
      taskId: row.id,
      title: row.title,
      type: row.type,
      minutes: row.minutes,
      completedBy: change.add.by,
      completedAt: change.add.at,
    });
  }
}

export const drizzleTasksRepository: TasksRepository = {
  async list() {
    const rows = await getDb().select().from(tasksItems).orderBy(asc(tasksItems.createdAt));
    return rows.map(toTask);
  },

  async find(id) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb().select().from(tasksItems).where(eq(tasksItems.id, id));
    return row && toTask(row);
  },

  async create(values, completion) {
    return getDb().transaction(async (tx) => {
      const [row] = await tx.insert(tasksItems).values(values).returning();
      await applyCompletion(tx, row!, completion);
      return toTask(row!);
    });
  },

  async update(id, values, completion) {
    if (!UUID.test(id)) return undefined;
    return getDb().transaction(async (tx) => {
      const [row] = await tx
        .update(tasksItems)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(tasksItems.id, id))
        .returning();
      if (!row) return undefined;
      await applyCompletion(tx, row, completion);
      return toTask(row);
    });
  },

  async remove(id) {
    if (!UUID.test(id)) return false;
    const removed = await getDb().delete(tasksItems).where(eq(tasksItems.id, id)).returning({ id: tasksItems.id });
    return removed.length > 0;
  },

  async dailyCompletions() {
    // Days are counted in Prague, wherever the database runs.
    const day = sql<string>`to_char(${tasksCompletions.completedAt} at time zone 'Europe/Prague', 'YYYY-MM-DD')`;
    const rows = await getDb()
      .select({
        personId: tasksCompletions.completedBy,
        day,
        count: sql<number>`count(*)::int`,
        minutes: sql<number>`coalesce(sum(${tasksCompletions.minutes}), 0)::int`,
      })
      .from(tasksCompletions)
      .groupBy(tasksCompletions.completedBy, day);
    return rows;
  },
};
