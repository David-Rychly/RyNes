import { ChevronDown } from "lucide-react";
import { Card } from "@repo/ui/components/card";
import { BODY_PART_LABEL, EQUIPMENT_LABEL } from "../../constants";
import { formatSeconds, readNumber, summarizeSets, type DraftExercise } from "../../lib";
import { PlannedHeader } from "./planned-header";
import { SetsPanel } from "./sets-panel";

/** One exercise of the template: its name and moves, then its sets, or a summary of them when closed. */
export function PlannedExercise({
  planned,
  open,
  isFirst,
  isLast,
  onToggle,
  onChange,
  onMove,
  onRemove,
}: {
  planned: DraftExercise;
  open: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<DraftExercise>) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const { exercise, sets, restSeconds } = planned;
  const rest = restSeconds ? `rest ${formatSeconds(restSeconds)}` : "no rest timer";
  const meta = [
    BODY_PART_LABEL[exercise.bodyPart],
    EQUIPMENT_LABEL[exercise.equipment].toLowerCase(),
    rest,
  ];
  const summary = summarizeSets(
    sets.map((s) => ({
      ...s,
      kg: readNumber(s.kg),
      reps: readNumber(s.reps),
      seconds: readNumber(s.seconds),
    })),
    exercise.tracking,
  );

  return (
    <Card variant="side" className="gap-3 p-card" aria-label={exercise.name} role="group">
      <PlannedHeader
        name={exercise.name}
        meta={meta.join(", ")}
        isFirst={isFirst}
        isLast={isLast}
        onMove={onMove}
        onRemove={onRemove}
      />
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-left type-small text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex-1">{summary}</span>
        <span className="text-subtle">{open ? "Hide sets" : "Edit sets"}</span>
        <ChevronDown
          aria-hidden
          strokeWidth={1.75}
          className={open ? "size-4 rotate-180" : "size-4"}
        />
      </button>
      {open ? <SetsPanel planned={planned} onChange={onChange} /> : null}
    </Card>
  );
}
