import { and, asc, eq, isNull } from "drizzle-orm";
import type { Exercise } from "@repo/shared/fitness";
import { getDb } from "../../../core/db";
import type { ExerciseRepository } from "../repository";
import { fitnessExercises } from "../schema";

export function toExercise(row: typeof fitnessExercises.$inferSelect): Exercise {
  const {
    id,
    name,
    description,
    bodyPart,
    alsoWorks,
    equipment,
    tracking,
    movement,
    videoUrl,
    imageUrl,
  } = row;
  return {
    id,
    name,
    description,
    bodyPart,
    alsoWorks,
    equipment,
    tracking,
    movement,
    videoUrl,
    imageUrl,
  };
}

// Ids come from the URL or the browser; a malformed one would make Postgres throw instead of finding nothing.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const present = (id: string) =>
  and(eq(fitnessExercises.id, id), isNull(fitnessExercises.removedAt));

export const drizzleExerciseRepository: ExerciseRepository = {
  async list() {
    const rows = await getDb()
      .select()
      .from(fitnessExercises)
      .where(isNull(fitnessExercises.removedAt))
      .orderBy(asc(fitnessExercises.name));
    return rows.map(toExercise);
  },

  async find(id) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb().select().from(fitnessExercises).where(present(id));
    return row && toExercise(row);
  },

  async create(input, userId) {
    const [row] = await getDb()
      .insert(fitnessExercises)
      .values({ ...input, createdBy: userId })
      .returning();
    return toExercise(row!);
  },

  async update(id, input) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb()
      .update(fitnessExercises)
      .set({ ...input, updatedAt: new Date() })
      .where(present(id))
      .returning();
    return row && toExercise(row);
  },

  async remove(id) {
    if (!UUID.test(id)) return false;
    const removed = await getDb()
      .update(fitnessExercises)
      .set({ removedAt: new Date() })
      .where(present(id))
      .returning({ id: fitnessExercises.id });
    return removed.length > 0;
  },
};
