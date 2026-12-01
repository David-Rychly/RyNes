// Supersets: exercises done back to back, resting only after the last of them. Each exercise says whether it
// goes with the one above (`supersetWithPrevious`), so a superset is a run of linked exercises.

type Linked = { supersetWithPrevious: boolean };

/** The list in runs: a superset is a run of more than one, every other exercise a run of its own. */
export function supersetGroups<T extends Linked>(items: T[]) {
  const groups: { start: number; items: T[] }[] = [];
  items.forEach((item, i) => {
    const last = groups.at(-1);
    if (item.supersetWithPrevious && last) last.items.push(item);
    else groups.push({ start: i, items: [item] });
  });
  return groups;
}

/**
 * Only the items to keep. One stays linked only when something above it in its superset stays too, so leaving out
 * the first of a superset doesn't tie the rest to the exercise before it.
 */
export function keepLinked<T extends Linked>(items: T[], keep: (item: T) => boolean): T[] {
  const kept: T[] = [];
  let runKept = false;
  for (const item of items) {
    if (!item.supersetWithPrevious) runKept = false;
    if (!keep(item)) continue;
    kept.push({ ...item, supersetWithPrevious: item.supersetWithPrevious && runKept });
    runKept = true;
  }
  return kept;
}

/** Links the item at `i` to the one above it, or unlinks it. The first item can't be linked. */
export const linkAt = <T extends Linked>(items: T[], i: number, linked: boolean): T[] =>
  items.map((item, j) => (j === i ? { ...item, supersetWithPrevious: linked && i > 0 } : item));

/** Whether a rest comes after the item: not when the next one is done straight after it. */
export const restsAfter = (items: Linked[], i: number) => !items[i + 1]?.supersetWithPrevious;
