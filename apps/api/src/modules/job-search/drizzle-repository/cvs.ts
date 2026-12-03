import { and, count, desc, eq } from "drizzle-orm";
import type { Cv } from "@repo/shared/job-search";
import { getDb } from "../../../core/db";
import type { CvRepository } from "../repository";
import { jobSearchApplications as apps, jobSearchCvs as cvs } from "../schema";
import { isUuid } from "./uuid";

type CvRow = typeof cvs.$inferSelect;

function toCv(row: CvRow, usedBy: number): Cv {
  const { id, description, addedOn, fileName, sizeBytes, url } = row;
  return { id, description, addedOn, fileName, sizeBytes, url, usedBy };
}

const own = (userId: string, id: string) => and(eq(cvs.userId, userId), eq(cvs.id, id));

async function usedBy(id: string): Promise<number> {
  const [row] = await getDb().select({ n: count() }).from(apps).where(eq(apps.cvId, id));
  return row?.n ?? 0;
}

export const drizzleCvRepository: CvRepository = {
  async list(userId) {
    const rows = await getDb()
      .select({ cv: cvs, n: count(apps.id) })
      .from(cvs)
      .leftJoin(apps, eq(apps.cvId, cvs.id))
      .where(eq(cvs.userId, userId))
      .groupBy(cvs.id)
      .orderBy(desc(cvs.addedOn), desc(cvs.createdAt));
    return rows.map((r) => toCv(r.cv, r.n));
  },

  async find(userId, id) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().select().from(cvs).where(own(userId, id));
    return row && toCv(row, await usedBy(row.id));
  },

  async create(userId, input) {
    const [row] = await getDb()
      .insert(cvs)
      .values({ ...input, userId })
      .returning();
    return toCv(row!, 0);
  },

  async update(userId, id, input) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().update(cvs).set(input).where(own(userId, id)).returning();
    return row && toCv(row, await usedBy(row.id));
  },

  async remove(userId, id) {
    if (!isUuid(id)) return false;
    const removed = await getDb().delete(cvs).where(own(userId, id)).returning({ id: cvs.id });
    return removed.length > 0;
  },
};
