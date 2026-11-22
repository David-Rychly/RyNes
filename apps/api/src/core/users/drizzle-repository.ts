import { asc, eq } from "drizzle-orm";
import type { User } from "@repo/shared/auth";
import { getDb } from "../db";
import type { UsersRepository } from "./repository";
import { users } from "./schema";

type Row = typeof users.$inferSelect;

function toUser({ id, name, email, role, createdAt }: Row): User {
  return { id, name, email, role, createdAt: createdAt.toISOString() };
}

// Ids come from the URL; a malformed one would make Postgres throw instead of finding nothing.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const drizzleUsersRepository: UsersRepository = {
  async list() {
    const rows = await getDb().select().from(users).orderBy(asc(users.createdAt));
    return rows.map(toUser);
  },

  async findById(id) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb().select().from(users).where(eq(users.id, id));
    return row && toUser(row);
  },

  async findByEmail(email) {
    const [row] = await getDb().select().from(users).where(eq(users.email, email));
    return row && { ...toUser(row), passwordHash: row.passwordHash };
  },

  async create(input) {
    const [row] = await getDb().insert(users).values(input).returning();
    return toUser(row!);
  },

  async setPasswordHash(id, passwordHash) {
    if (!UUID.test(id)) return false;
    const updated = await getDb()
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id });
    return updated.length > 0;
  },

  async remove(id) {
    if (!UUID.test(id)) return false;
    const removed = await getDb().delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return removed.length > 0;
  },
};
