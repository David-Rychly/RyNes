/** The first message in a nested error object, such as one exercise's errors, depth first. */
export function firstError(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("message" in error && typeof error.message === "string") return error.message;
  for (const [key, value] of Object.entries(error)) {
    if (key === "ref") continue; // The field's element, not an error.
    const found = firstError(value);
    if (found) return found;
  }
  return undefined;
}
