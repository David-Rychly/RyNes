/** What a server action says back. */
export type ActionResult = { status: "done" } | { status: "failed"; error: string };

/** A save that hands back the new item's id, to open it. */
export type SaveResult = { status: "done"; id: string } | { status: "failed"; error: string };
