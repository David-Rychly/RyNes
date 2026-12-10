import type { CreateUser, User } from "@repo/shared/auth";
import { drizzleUsersRepository } from "./drizzle-repository";
import { hashPassword, verifyPassword } from "./password";
import type { UsersRepository } from "./repository";

/** Something the person asked for can't be done. The message is shown to them as it is. */
export class UserError extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

export function createUsersService(repo: UsersRepository) {
  // Checked when the email is unknown too, so a wrong email takes as long as a wrong password.
  let dummyHash: Promise<string> | undefined;

  return {
    list(): Promise<User[]> {
      return repo.list();
    },

    findById(id: string): Promise<User | undefined> {
      return repo.findById(id);
    },

    /** The account that signs in with this email, without its password hash. */
    async findByEmail(email: string): Promise<User | undefined> {
      const found = await repo.findByEmail(email.trim().toLowerCase());
      if (!found) return undefined;
      const { passwordHash: _, ...user } = found;
      return user;
    },

    /** The user, or undefined when the email and password don't match. */
    async authenticate(email: string, password: string): Promise<User | undefined> {
      const found = await repo.findByEmail(email.trim().toLowerCase());
      const valid = await verifyPassword(password, found?.passwordHash ?? (await (dummyHash ??= hashPassword("not-a-real-password"))));
      if (!found || !valid) return undefined;
      const { passwordHash: _, ...user } = found;
      return user;
    },

    async create(input: CreateUser): Promise<User> {
      const email = input.email.trim().toLowerCase();
      if (await repo.findByEmail(email)) throw new UserError(409, "Someone already signs in with that email.");
      return repo.create({
        name: input.name.trim(),
        email,
        role: input.role,
        passwordHash: await hashPassword(input.password),
      });
    },

    async setPassword(id: string, password: string): Promise<void> {
      const updated = await repo.setPasswordHash(id, await hashPassword(password));
      if (!updated) throw new UserError(404, "That account doesn't exist any more.");
    },

    /** Removing an account signs it out everywhere, since every request checks the user still exists. */
    async remove(id: string, actingUserId: string): Promise<void> {
      if (id === actingUserId) throw new UserError(400, "You can't remove your own account.");
      const removed = await repo.remove(id);
      if (!removed) throw new UserError(404, "That account doesn't exist any more.");
    },
  };
}

export const usersService = createUsersService(drizzleUsersRepository);
