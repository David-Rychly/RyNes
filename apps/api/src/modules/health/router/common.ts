import type { Response } from "express";
import { requireRole } from "../../../core/auth/middleware";

/** Guests can look, not change. */
export const familyOnly = requireRole("admin", "member");

/** What this needs from a zod schema, so the API doesn't depend on zod itself. */
type Schema<T> = {
  safeParse(
    value: unknown,
  ): { success: true; data: T } | { success: false; error: { issues: { message: string }[] } };
};

/** The parsed value, or undefined after answering 400 with the first problem. */
export function parse<T>(schema: Schema<T>, value: unknown, res: Response): T | undefined {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;
  res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  return undefined;
}
