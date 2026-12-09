/** Positions of the steps, newest first: the later day on top, and within a day the one given last on top. */
export const newestFirst = (days: string[]): number[] =>
  days.map((_, i) => i).sort((a, b) => days[b]!.localeCompare(days[a]!) || b - a);
