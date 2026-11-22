import { parseArgs } from "node:util";
import { createInterface } from "node:readline/promises";
import { CreateUser } from "@repo/shared/auth";
import { usersService } from "./service";

// Adds an account from the terminal. Needed once, for the first admin; after that, use Settings in the app.
//   pnpm --filter api user:create --name David --email david@example.com --role admin
// Asks for the password, so it doesn't end up in your shell history.

const { values } = parseArgs({
  options: { name: { type: "string" }, email: { type: "string" }, role: { type: "string", default: "member" } },
});

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question("Password (at least 8 characters): ");
rl.close();

const parsed = CreateUser.safeParse({ ...values, password });
if (!parsed.success) {
  console.error(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n"));
  process.exit(1);
}

try {
  const user = await usersService.create(parsed.data);
  console.log(`Added ${user.name} <${user.email}> as ${user.role}.`);
  process.exit(0);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
