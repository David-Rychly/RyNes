import type { Targets } from "@repo/shared/health";
import { formatKg, formatLongDate } from "../../lib";

const paceFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

/** One sentence on when the target comes, at this pace. */
export function paceLine(target: string, { kgToGo, weeklyKg, expectedBy }: Targets) {
  if (kgToGo === 0) return `You're at your target of ${target}.`;
  if (!expectedBy) return `At these calories you won't get to ${target}. Eat less to lose weight.`;
  // A date this far ahead is a guess, so it's worded as one.
  return `${target} around ${formatLongDate(expectedBy)}, losing about ${paceFormat.format(weeklyKg)} kg a week (${formatKg(kgToGo)} to go).`;
}
