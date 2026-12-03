import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Application, ApplicationInput } from "@repo/shared/job-search";
import { getDb } from "../../../core/db";
import type { ApplicationRepository } from "../repository";
import { jobSearchApplications as apps, jobSearchEvents as events } from "../schema";
import { isUuid } from "./uuid";

type AppRow = typeof apps.$inferSelect;
type EventRow = typeof events.$inferSelect;
type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

function toApplication(row: AppRow, rows: EventRow[]): Application {
  const { id, company, source, appliedOn, link, posting, coverLetter, cvId } = row;
  const own = rows.filter((e) => e.applicationId === id);
  const steps = own.map(({ day, description, outcome }) => ({ day, description, outcome }));
  return { id, company, source, appliedOn, link, posting, coverLetter, cvId, events: steps };
}

async function eventsOf(ids: string[]): Promise<EventRow[]> {
  if (ids.length === 0) return [];
  return getDb()
    .select()
    .from(events)
    .where(inArray(events.applicationId, ids))
    .orderBy(asc(events.day), asc(events.position));
}

async function writeEvents(tx: Tx, applicationId: string, input: ApplicationInput) {
  await tx.delete(events).where(eq(events.applicationId, applicationId));
  if (input.events.length === 0) return;
  await tx
    .insert(events)
    .values(input.events.map((e, position) => ({ ...e, applicationId, position })));
}

const fields = ({ events: _events, ...rest }: ApplicationInput) => rest;
const own = (userId: string, id: string) => and(eq(apps.userId, userId), eq(apps.id, id));

export const drizzleApplicationRepository: ApplicationRepository = {
  async list(userId) {
    const rows = await getDb()
      .select()
      .from(apps)
      .where(eq(apps.userId, userId))
      .orderBy(desc(apps.appliedOn), desc(apps.createdAt));
    const steps = await eventsOf(rows.map((r) => r.id));
    return rows.map((r) => toApplication(r, steps));
  },

  async find(userId, id) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().select().from(apps).where(own(userId, id));
    return row && toApplication(row, await eventsOf([row.id]));
  },

  async create(userId, input) {
    const row = await getDb().transaction(async (tx) => {
      const [created] = await tx
        .insert(apps)
        .values({ ...fields(input), userId })
        .returning();
      await writeEvents(tx, created!.id, input);
      return created!;
    });
    return toApplication(row, await eventsOf([row.id]));
  },

  async update(userId, id, input) {
    if (!isUuid(id)) return undefined;
    const row = await getDb().transaction(async (tx) => {
      const [updated] = await tx
        .update(apps)
        .set({ ...fields(input), updatedAt: new Date() })
        .where(own(userId, id))
        .returning();
      if (updated) await writeEvents(tx, id, input);
      return updated;
    });
    return row && toApplication(row, await eventsOf([row.id]));
  },

  async remove(userId, id) {
    if (!isUuid(id)) return false;
    const removed = await getDb()
      .delete(apps)
      .where(own(userId, id))
      .returning({ id: apps.id });
    return removed.length > 0;
  },
};
