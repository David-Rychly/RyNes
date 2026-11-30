/** Something the person asked for can't be done. The message is shown to them as it is. */
export class FitnessError extends Error {
  constructor(
    readonly status: 400 | 403 | 404,
    message: string,
  ) {
    super(message);
  }
}

export const NO_EXERCISE = "That exercise isn't on the list any more.";
export const NO_TEMPLATE = "That template isn't there any more.";
