import { and, desc, eq } from "drizzle-orm";
import type { Application, ApplicationInput } from "@repo/shared/job-search";
import { getDb } from "../../../core/db";
import type { ApplicationRepository } from "../repository";
import { jobSearchApplications as apps } from "../schema";
import { childrenFor, childrenOf, writeChildren } from "./children";
import { isUuid } from "./uuid";

type AppRow = typeof apps.$inferSelect;
type ChildRows = Awaited<ReturnType<typeof childrenOf>>;

function toApplication(row: AppRow, children: ChildRows): Application {
  const {
    id,
    company,
    source,
    appliedOn,
    isDraft,
    link,
    description,
    note,
    posting,
    coverLetter,
    cvId,
  } = row;
  const own = childrenFor(id, children);
  return {
    id,
    company,
    source,
    appliedOn,
    isDraft,
    link,
    description,
    note,
    posting,
    coverLetter,
    cvId,
    ...own,
  };
}

const fields = ({ events: _events, contacts: _contacts, ...rest }: ApplicationInput) => rest;
const own = (userId: string, id: string) => and(eq(apps.userId, userId), eq(apps.id, id));

export const drizzleApplicationRepository: ApplicationRepository = {
  async list(userId) {
    const rows = await getDb()
      .select()
      .from(apps)
      .where(eq(apps.userId, userId))
      .orderBy(desc(apps.appliedOn), desc(apps.createdAt));
    const children = await childrenOf(rows.map((r) => r.id));
    return rows.map((r) => toApplication(r, children));
  },

  async find(userId, id) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().select().from(apps).where(own(userId, id));
    return row && toApplication(row, await childrenOf([row.id]));
  },

  async create(userId, input) {
    const row = await getDb().transaction(async (tx) => {
      const [created] = await tx
        .insert(apps)
        .values({ ...fields(input), userId })
        .returning();
      await writeChildren(tx, created!.id, input);
      return created!;
    });
    return toApplication(row, await childrenOf([row.id]));
  },

  async update(userId, id, input) {
    if (!isUuid(id)) return undefined;
    const row = await getDb().transaction(async (tx) => {
      const [updated] = await tx
        .update(apps)
        .set({ ...fields(input), updatedAt: new Date() })
        .where(own(userId, id))
        .returning();
      if (updated) await writeChildren(tx, id, input);
      return updated;
    });
    return row && toApplication(row, await childrenOf([row.id]));
  },

  async remove(userId, id) {
    if (!isUuid(id)) return false;
    const removed = await getDb().delete(apps).where(own(userId, id)).returning({ id: apps.id });
    return removed.length > 0;
  },
};
