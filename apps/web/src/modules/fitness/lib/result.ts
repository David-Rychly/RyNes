/** What a server action says back. */
export type ActionResult = { status: "done" } | { status: "failed"; error: string };

/** What a server action that makes something says back: the new thing's id. */
export type CreatedResult = { status: "done"; id: string } | { status: "failed"; error: string };
