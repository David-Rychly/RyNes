/** What a server action says back. */
export type ActionResult = { status: "done" } | { status: "failed"; error: string };

export type FillActionResult =
  { status: "done"; added: number } | { status: "failed"; error: string };
