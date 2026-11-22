// Shared by the proxy and the server code, so it imports nothing Next.js-specific.

/** The session cookie: the API's token, `httpOnly` so page scripts can't read it. */
export const SESSION_COOKIE = "session";

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set. Add it to the .env file in the repo root (same as the API's).");
  return secret;
}

/** Where to go after signing in: only a path in this app, never another site. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/";
}
