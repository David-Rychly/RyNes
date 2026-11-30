/** What a server action says back. */
export type ActionResult = { status: "done" } | { status: "failed"; error: string };
