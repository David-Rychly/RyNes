import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import type { Exercise } from "@repo/shared/fitness";
import { getDb } from "../../../core/db";
import type { ExerciseRepository } from "../repository";
import { fitnessExercises } from "../schema";
import { isUuid } from "./uuid";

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
    guide,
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
    guide: guide as Exercise["guide"],
  };
}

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
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().select().from(fitnessExercises).where(present(id));
    return row && toExercise(row);
  },

  async findMany(ids) {
    const valid = ids.filter(isUuid);
    if (valid.length === 0) return [];
    const rows = await getDb()
      .select()
      .from(fitnessExercises)
      .where(inArray(fitnessExercises.id, valid));
    return rows.map(toExercise);
  },

  async create(input, userId) {
    const [row] = await getDb()
      .insert(fitnessExercises)
      .values({ ...input, createdBy: userId })
      .returning();
    return toExercise(row!);
  },

  async update(id, input) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb()
      .update(fitnessExercises)
      .set({ ...input, updatedAt: new Date() })
      .where(present(id))
      .returning();
    return row && toExercise(row);
  },

  async remove(id) {
    if (!isUuid(id)) return false;
    const removed = await getDb()
      .update(fitnessExercises)
      .set({ removedAt: new Date() })
      .where(present(id))
      .returning({ id: fitnessExercises.id });
    return removed.length > 0;
  },
};
