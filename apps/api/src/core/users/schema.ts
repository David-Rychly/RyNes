import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["admin", "member", "guest"]);

/** Everyone who can sign in. A core table: modules may reference it (`user_id`), never the other way round. */
export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  /** Stored lowercased, so sign-in ignores case. */
  email: text().notNull().unique(),
  name: text().notNull(),
  role: userRole().notNull().default("member"),
  /** scrypt, see password.ts. */
  passwordHash: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
