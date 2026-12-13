/** Something the person asked for can't be done. The message is shown to them as it is. */
export class JobSearchError extends Error {
  constructor(
    readonly status: 400 | 404,
    message: string,
  ) {
    super(message);
  }
}

export const NO_APPLICATION = "That application isn't on the list any more.";
export const NO_CV = "That CV version isn't on the list any more.";
export const CV_IN_USE =
  "An application sent this CV version, so it stays to keep your history complete.";
export const DRAFT_WITH_STEPS = "A draft can't have steps yet. Remove them, or save it as sent.";
