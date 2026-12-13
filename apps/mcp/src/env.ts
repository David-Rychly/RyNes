// The server's settings, from apps/mcp/.env (see .env.example).
// Read when a tool runs, not at startup: the server always starts, and a tool that can't work says why, so
// Claude can tell you what to fix instead of showing only "failed".

export type Env = {
  /** The rynes API, such as http://localhost:4001 or the live one. No trailing slash. */
  apiUrl: string;
  /** The rynes web, such as http://localhost:4000 or the live one. No trailing slash. */
  webUrl: string;
  /** A sign-in token made with token:create. Whoever has it acts as you. */
  token: string;
};

function required(name: string, hint: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set. ${hint} Put it in apps/mcp/.env.`);
  return value;
}

export function env(): Env {
  return {
    apiUrl: required(
      "API_URL",
      "Use http://localhost:4001 with pnpm dev running, or the live API.",
    ).replace(/\/+$/, ""),
    webUrl: required(
      "WEB_URL",
      "Use http://localhost:4000 with pnpm dev running, or the live URL.",
    ).replace(/\/+$/, ""),
    token: required(
      "RYNES_TOKEN",
      "Make one with: pnpm --filter api token:create --email <your email>.",
    ),
  };
}
