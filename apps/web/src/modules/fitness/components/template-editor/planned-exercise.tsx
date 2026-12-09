import { useFormContext, useWatch } from "react-hook-form";
import { ChevronDown } from "lucide-react";
import { Card } from "@repo/ui/components/card";
import { ErrorLine } from "@/components/form/field";
import { BODY_PART_LABEL, EQUIPMENT_LABEL } from "../../constants";
import { formatSeconds, readNumber, summarizeSets, type TemplateDraft } from "../../lib";
import { firstError } from "./first-error";
import { PlannedHeader } from "./planned-header";
import { SetsPanel } from "./sets-panel";

/** One exercise of the template: its name and moves, then its sets, or a summary of them when closed. */
export function PlannedExercise({
  index,
  open,
  isFirst,
  isLast,
  onToggle,
  onMove,
  onRemove,
}: {
  /** Its place in the form's `exercises`. */
  index: number;
  open: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const { formState } = useFormContext<TemplateDraft>();
  const planned = useWatch<TemplateDraft, `exercises.${number}`>({ name: `exercises.${index}` });
  const { exercise, sets, restSeconds } = planned;
  const error = firstError(formState.errors.exercises?.[index]);
  const rest = restSeconds ? `rest ${formatSeconds(restSeconds)}` : "no rest timer";
  const meta = [BODY_PART_LABEL[exercise.bodyPart], EQUIPMENT_LABEL[exercise.equipment].toLowerCase(), rest];
  const summary = summarizeSets(
    sets.map((s) => ({ ...s, kg: readNumber(s.kg), reps: readNumber(s.reps), seconds: readNumber(s.seconds) })),
    exercise.tracking,
  );

  return (
    <Card variant="side" className="gap-3 p-card" aria-label={exercise.name} role="group">
      <PlannedHeader
        name={exercise.name}
        guide={exercise.guide}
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
        <ChevronDown aria-hidden strokeWidth={1.75} className={open ? "size-4 rotate-180" : "size-4"} />
      </button>
      {open ? <SetsPanel index={index} exercise={exercise} /> : null}
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </Card>
  );
}
