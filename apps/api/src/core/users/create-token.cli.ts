import { parseArgs } from "node:util";
import { signToken } from "@repo/shared/auth-token";
import { jwtSecret } from "../auth/middleware";
import { usersService } from "./service";

// Makes a long-lived sign-in token for one account, for a program that can't sign in itself (the MCP server).
//   pnpm --filter api token:create --email david@example.com --days 365
// Only the token goes to stdout, so it can be piped into a file; everything else goes to stderr.
// Treat it like a password: whoever has it is that person until it expires.

const { values } = parseArgs({
  options: { email: { type: "string" }, days: { type: "string", default: "365" } },
});

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const email = values.email ?? fail("Pass the account's email: --email david@example.com");
const days = Number(values.days);
if (!Number.isInteger(days) || days < 1) fail("Pass --days as a whole number of days, 1 or more.");

try {
  const user = (await usersService.findByEmail(email)) ?? fail("Nobody signs in with that email.");
  const claims = { sub: user.id, name: user.name, role: user.role };
  const token = await signToken(claims, jwtSecret(), undefined, days * 24 * 60 * 60);
  console.error(`Token for ${user.name} (${user.role}), valid ${days} days:`);
  console.log(token);
  process.exit(0);
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}
