import { z } from "zod";

// Sign-in and accounts. Core, not a module: every module sits behind it.

/** `admin` manages accounts, `member` is family, `guest` is someone visiting the app (no account management). */
export const Role = z.enum(["admin", "member", "guest"]);
export type Role = z.infer<typeof Role>;

/** An account as the app shows it. The password hash never leaves the API. */
export const User = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: Role,
  createdAt: z.string(),
});
export type User = z.infer<typeof User>;

export const UserList = z.array(User);

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("That doesn't look like an email address."));
const password = z.string().min(8, "Use at least 8 characters for the password.").max(200);

export const LoginRequest = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(200),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const LoginResponse = z.object({ token: z.string(), user: User });
export type LoginResponse = z.infer<typeof LoginResponse>;

/** An admin adds someone and sets the password they asked for. */
export const CreateUser = z.object({
  name: z.string().trim().min(1, "Add their name.").max(80),
  email,
  role: Role,
  password,
});
export type CreateUser = z.infer<typeof CreateUser>;

export const SetPassword = z.object({ password });
export type SetPassword = z.infer<typeof SetPassword>;

/** What the API answers with when something is wrong: a sentence the web can show as it is. */
export const ApiError = z.object({ error: z.string() });
