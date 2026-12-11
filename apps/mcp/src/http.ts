import { ApiError } from "@repo/shared/auth";
import type { z } from "zod";
import { env } from "./env";

/** Reads from the API. Throws a sentence Claude can act on when something is wrong. */
export function getJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  return call("GET", path, schema);
}

/** Writes to the API. Fails the same way as getJson. */
export function sendJson<T>(
  method: "POST" | "PUT",
  path: string,
  body: unknown,
  schema: z.ZodType<T>,
): Promise<T> {
  return call(method, path, schema, body);
}

/** What went wrong, as a sentence: the API's own when it sent one. */
async function problem(res: Response): Promise<string> {
  if (res.status === 401)
    return "The rynes token is no longer valid. Make a new one with token:create.";
  const body = ApiError.safeParse(await res.json().catch(() => null));
  return body.success ? body.data.error : `The rynes API answered with status ${res.status}.`;
}

async function call<T>(
  method: string,
  path: string,
  schema: z.ZodType<T>,
  body?: unknown,
): Promise<T> {
  const { apiUrl, token } = env();

  const res = await fetch(`${apiUrl}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch((cause: unknown) => {
    throw new Error(`Can't reach the rynes API at ${apiUrl}. Is it running?`, { cause });
  });

  if (!res.ok) throw new Error(await problem(res));

  const parsed = schema.safeParse(await res.json().catch(() => null));
  if (!parsed.success) {
    console.error(`${method} ${path}:`, parsed.error.issues);
    throw new Error("The rynes API answered in an unexpected shape.");
  }
  return parsed.data;
}
