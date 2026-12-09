import { asc, eq, inArray } from "drizzle-orm";
import type { Application, ApplicationInput } from "@repo/shared/job-search";
import { getDb } from "../../../core/db";
import { jobSearchContacts as contacts, jobSearchEvents as events } from "../schema";

// An application's steps and contacts: rows of their own, written and read together with it.

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];
type Children = Pick<Application, "events" | "contacts">;
type ChildRows = {
  events: (typeof events.$inferSelect)[];
  contacts: (typeof contacts.$inferSelect)[];
};

/** The steps (oldest first) and contacts (as given) of these applications. */
export async function childrenOf(ids: string[]): Promise<ChildRows> {
  if (ids.length === 0) return { events: [], contacts: [] };
  const db = getDb();
  const [steps, people] = await Promise.all([
    db
      .select()
      .from(events)
      .where(inArray(events.applicationId, ids))
      .orderBy(asc(events.day), asc(events.position)),
    db.select().from(contacts).where(inArray(contacts.applicationId, ids)).orderBy(asc(contacts.position)),
  ]);
  return { events: steps, contacts: people };
}

/** One application's steps and contacts, picked out of `rows`. */
export function childrenFor(applicationId: string, rows: ChildRows): Children {
  return {
    events: rows.events
      .filter((e) => e.applicationId === applicationId)
      .map(({ day, description, detail, outcome }) => ({ day, description, detail, outcome })),
    contacts: rows.contacts
      .filter((c) => c.applicationId === applicationId)
      .map(({ name, email, phone, role, company }) => ({ name, email, phone, role, company })),
  };
}

/** Replaces the application's steps and contacts with the input's. */
export async function writeChildren(tx: Tx, applicationId: string, input: ApplicationInput) {
  await tx.delete(events).where(eq(events.applicationId, applicationId));
  await tx.delete(contacts).where(eq(contacts.applicationId, applicationId));
  if (input.events.length > 0) {
    await tx.insert(events).values(input.events.map((e, position) => ({ ...e, applicationId, position })));
  }
  if (input.contacts.length > 0) {
    await tx.insert(contacts).values(input.contacts.map((c, position) => ({ ...c, applicationId, position })));
  }
}
