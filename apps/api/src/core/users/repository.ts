import type { Role, User } from "@repo/shared/auth";

/** A user with the password hash, for sign-in only. Never sent to the web. */
export type UserWithHash = User & { passwordHash: string };

export interface UsersRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<UserWithHash | undefined>;
  create(input: { name: string; email: string; role: Role; passwordHash: string }): Promise<User>;
  /** False when there's no such user. */
  setPasswordHash(id: string, passwordHash: string): Promise<boolean>;
  /** False when there's no such user. */
  remove(id: string): Promise<boolean>;
}
