/** The plates a gym has, heaviest first, in kg. */
export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Bars to choose from: men's Olympic, women's Olympic, and a short or technique bar. */
export const BARS = [20, 15, 10];

/**
 * The plates on each side of the bar for a total weight, heaviest first, and what's left per side when the plates
 * can't make it exactly. Null when the total is lighter than the bar.
 */
export function platesPerSide(total: number, bar: number) {
  if (total < bar) return null;
  let side = (total - bar) / 2;
  const plates: number[] = [];
  for (const plate of PLATES) {
    while (side >= plate - 1e-9) {
      plates.push(plate);
      side -= plate;
    }
  }
  return { plates, left: Math.round(side * 1000) / 1000 };
}

/** The different weights, warm-ups included, in the order they come, ignoring empty ones. */
export const distinctWeights = (kgs: (number | null)[]) => [
  ...new Set(kgs.flatMap((kg) => (kg && kg > 0 ? [kg] : []))),
];
