/** Something the person asked for can't be done. The message is shown to them as it is. */
export class HealthError extends Error {
  constructor(
    readonly status: 400 | 404,
    message: string,
  ) {
    super(message);
  }
}

export const NO_DISH = "That dish isn't on the list any more.";
