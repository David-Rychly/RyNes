import { eq } from "drizzle-orm";
import type { TemplateInput } from "@repo/shared/fitness";
import { getDb } from "../../../core/db";
import type { TemplateRepository } from "../repository";
import { fitnessTemplateExercises, fitnessTemplates } from "../schema";
import { findTemplate, listTemplates, type Db } from "./template-reads";
import { isUuid } from "./uuid";

/** Writes the template's exercises, in order. */
async function insertExercises(tx: Db, templateId: string, input: TemplateInput) {
  if (input.exercises.length === 0) return;
  await tx
    .insert(fitnessTemplateExercises)
    .values(input.exercises.map((e, position) => ({ ...e, templateId, position })));
}

export const drizzleTemplateRepository: TemplateRepository = {
  list: () => listTemplates(),

  find: async (id) => (isUuid(id) ? findTemplate(id) : undefined),

  create: (input, userId) =>
    getDb().transaction(async (tx) => {
      const [row] = await tx
        .insert(fitnessTemplates)
        .values({ name: input.name, note: input.note, userId })
        .returning({ id: fitnessTemplates.id });
      await insertExercises(tx, row!.id, input);
      return (await findTemplate(row!.id, tx))!;
    }),

  update: async (id, input) => {
    if (!isUuid(id)) return undefined;
    return getDb().transaction(async (tx) => {
      const [row] = await tx
        .update(fitnessTemplates)
        .set({ name: input.name, note: input.note, updatedAt: new Date() })
        .where(eq(fitnessTemplates.id, id))
        .returning({ id: fitnessTemplates.id });
      if (!row) return undefined;
      await tx.delete(fitnessTemplateExercises).where(eq(fitnessTemplateExercises.templateId, id));
      await insertExercises(tx, id, input);
      return findTemplate(id, tx);
    });
  },

  async remove(id) {
    if (!isUuid(id)) return false;
    const removed = await getDb()
      .delete(fitnessTemplates)
      .where(eq(fitnessTemplates.id, id))
      .returning({ id: fitnessTemplates.id });
    return removed.length > 0;
  },
};
