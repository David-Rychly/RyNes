import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Role } from "@repo/shared/auth";
import { verifyToken } from "@repo/shared/auth-token";
import { jwtSecret, SESSION_COOKIE } from "./cookie";

/** Who is signed in, as the token says. The API checks the account again on every call. */
export type SessionUser = { id: string; name: string; role: Role };

type Session = SessionUser & { token: string };

// Reads the request's cookie, so call it only inside a <Suspense> boundary or a server action.
// `cache` checks the token once per request however many components ask.
const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Checking the expiry reads the clock, which Next.js allows only once the render is at request time.
  await connection();
  const claims = token ? await verifyToken(token, jwtSecret()) : null;
  return claims && token ? { id: claims.sub, name: claims.name, role: claims.role, token } : null;
});

/** The signed-in user, or a redirect to sign-in. */
export async function getCurrentUser(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  return { id: session.id, name: session.name, role: session.role };
}

/** The token to send to the API, or a redirect to sign-in. */
export async function getSessionToken(): Promise<string> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.token;
}

/** For admin-only server actions. The API checks the role too; this is so the action fails early and clearly. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (user.role !== "admin") throw new Error("Only an admin can manage accounts.");
  return user;
}

/** "Admin", "Family", "Guest": the role as the app says it. */
export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", member: "Family", guest: "Guest" };
