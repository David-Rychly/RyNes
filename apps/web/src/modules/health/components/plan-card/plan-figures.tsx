import type { Targets } from "@repo/shared/health";
import { SLOT_LABEL, SLOTS } from "../../constants";
import { formatKcal } from "../../lib";

/** How the day's calories split over the meals, and the protein to aim for. */
export function PlanFigures({ targets }: { targets: Targets }) {
  const rows = [
    ...SLOTS.map((slot) => ({ label: SLOT_LABEL[slot], value: formatKcal(targets.perSlot[slot]) })),
    { label: "Protein", value: `${targets.proteinG} g` },
  ];

  return (
    <dl>
      {rows.map((row) => (
        <div
          key={row.label}
          className="type-small flex justify-between gap-3 border-t py-row first:border-t-0"
        >
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="type-num">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
