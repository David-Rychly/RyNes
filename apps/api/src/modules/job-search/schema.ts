import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "../../core/users/schema";

// Private to the person: nobody else sees another person's job search.

export const jobSearchOutcome = pgEnum("job_search_outcome", [
  "waiting",
  "offer",
  "denied",
  "withdrawn",
]);

/** One CV file, uploaded once and picked for each application it went with. */
export const jobSearchCvs = pgTable(
  "job_search_cvs",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    description: text().notNull(),
    addedOn: date({ mode: "string" }).notNull(),
    fileName: text().notNull(),
    sizeBytes: integer().notNull(),
    url: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId)],
);

export const jobSearchApplications = pgTable(
  "job_search_applications",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    company: text().notNull(),
    source: text().notNull().default(""),
    appliedOn: date({ mode: "string" }).notNull(),
    isDraft: boolean().notNull().default(false),
    link: text().notNull().default(""),
    description: text().notNull().default(""),
    note: text().notNull().default(""),
    posting: text().notNull().default(""),
    coverLetter: text().notNull().default(""),
    // A CV that an application sent can't be removed (see the service), so this never dangles. "no action" rather
    // than "restrict": it's checked at the end of the statement, so removing a user still cascades through both.
    cvId: uuid().references(() => jobSearchCvs.id, { onDelete: "no action" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId), index().on(t.cvId)],
);

/** People to talk to about an application, in the order the person gave them. Saved together with it. */
export const jobSearchContacts = pgTable(
  "job_search_contacts",
  {
    id: uuid().primaryKey().defaultRandom(),
    applicationId: uuid()
      .notNull()
      .references(() => jobSearchApplications.id, { onDelete: "cascade" }),
    position: smallint().notNull(),
    name: text().notNull(),
    email: text().notNull().default(""),
    phone: text().notNull().default(""),
    role: text().notNull().default(""),
    company: text().notNull().default(""),
  },
  (t) => [index().on(t.applicationId)],
);

/** What happened after applying, in order. Saved together with its application. */
export const jobSearchEvents = pgTable(
  "job_search_events",
  {
    id: uuid().primaryKey().defaultRandom(),
    applicationId: uuid()
      .notNull()
      .references(() => jobSearchApplications.id, { onDelete: "cascade" }),
    /** Keeps the order the person gave steps on the same day. */
    position: smallint().notNull(),
    day: date({ mode: "string" }).notNull(),
    description: text().notNull(),
    detail: text().notNull().default(""),
    outcome: jobSearchOutcome().notNull(),
  },
  (t) => [index().on(t.applicationId)],
);
