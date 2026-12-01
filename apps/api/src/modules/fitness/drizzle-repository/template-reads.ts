import { asc, eq, inArray } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { PostgresJsQueryResultHKT } from "drizzle-orm/postgres-js";
import type { Template, TemplateSummary } from "@repo/shared/fitness";
import { getDb } from "../../../core/db";
import { users } from "../../../core/users/schema";
import { fitnessExercises, fitnessTemplateExercises, fitnessTemplates } from "../schema";
import { toExercise } from "./exercises";

/** The database or a transaction on it. */
export type Db = PgDatabase<PostgresJsQueryResultHKT>;

const head = {
  id: fitnessTemplates.id,
  name: fitnessTemplates.name,
  note: fitnessTemplates.note,
  ownerId: fitnessTemplates.userId,
  ownerName: users.name,
};

/** The exercises of some templates with the exercises themselves, in template order. */
const exercisesOf = (db: Db, templateIds: string[]) =>
  db
    .select()
    .from(fitnessTemplateExercises)
    .innerJoin(fitnessExercises, eq(fitnessTemplateExercises.exerciseId, fitnessExercises.id))
    .where(inArray(fitnessTemplateExercises.templateId, templateIds))
    .orderBy(asc(fitnessTemplateExercises.position));

export async function listTemplates(db: Db = getDb()): Promise<TemplateSummary[]> {
  const templates = await db
    .select(head)
    .from(fitnessTemplates)
    .innerJoin(users, eq(fitnessTemplates.userId, users.id))
    .orderBy(asc(users.name), asc(fitnessTemplates.name));
  if (templates.length === 0) return [];
  const rows = await exercisesOf(
    db,
    templates.map((t) => t.id),
  );
  return templates.map(({ id, name, ownerId, ownerName }) => {
    const own = rows.filter((r) => r.fitness_template_exercises.templateId === id);
    return {
      id,
      name,
      ownerId,
      ownerName,
      exercises: own.map((r) => r.fitness_exercises.name),
      setCount: own.reduce(
        (n, r) => n + r.fitness_template_exercises.sets.filter((s) => !s.warmup).length,
        0,
      ),
    };
  });
}

export async function findTemplate(id: string, db: Db = getDb()): Promise<Template | undefined> {
  const [template] = await db
    .select(head)
    .from(fitnessTemplates)
    .innerJoin(users, eq(fitnessTemplates.userId, users.id))
    .where(eq(fitnessTemplates.id, id));
  if (!template) return undefined;
  const rows = await exercisesOf(db, [id]);
  return {
    ...template,
    exercises: rows.map(({ fitness_template_exercises: te, fitness_exercises: e }) => ({
      exerciseId: te.exerciseId,
      restSeconds: te.restSeconds,
      supersetWithPrevious: te.supersetWithPrevious,
      sets: te.sets,
      exercise: toExercise(e),
    })),
  };
}
