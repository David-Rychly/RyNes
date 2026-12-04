import { useFormContext } from "react-hook-form";
import { X } from "lucide-react";
import type { Tracking } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { SET_FIELDS } from "../../constants";
import type { DraftSet, TemplateDraft } from "../../lib";

/** The planned sets as a small table of fields, warm-ups marked W. */
export function SetRows({
  index,
  name,
  tracking,
  rows,
  onRemove,
}: {
  /** The exercise's place in the form's `exercises`. */
  index: number;
  /** The exercise's name, for the fields' labels. */
  name: string;
  tracking: Tracking;
  /** The sets as laid out by the field array (`id` is the React key). */
  rows: (DraftSet & { id: string })[];
  onRemove: (i: number) => void;
}) {
  const { register, formState } = useFormContext<TemplateDraft>();
  const errors = formState.errors.exercises?.[index]?.sets;
  const [{ field: first, label: firstLabel }, { field: second, label: secondLabel }] =
    SET_FIELDS[tracking];
  let working = 0;

  return (
    <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] items-center gap-2">
      <span className="type-small text-center font-semibold text-subtle">Set</span>
      <span className="type-small font-semibold text-subtle">{firstLabel}</span>
      <span className="type-small font-semibold text-subtle">{secondLabel}</span>
      <span />
      {rows.map((s, i) => {
        const label = s.warmup ? "W" : String(++working);
        const which = s.warmup ? `warm-up set` : `set ${label}`;
        return (
          <div key={s.id} className="contents">
            <span className="type-num text-center text-muted-foreground">{label}</span>
            {[first, second].map((field, col) => (
              <Input
                key={field}
                inputMode={field === "kg" ? "decimal" : "numeric"}
                aria-label={`${col === 0 ? firstLabel : secondLabel}, ${which} of ${name}`}
                aria-invalid={!!errors?.[i]?.[field] || undefined}
                className="type-num"
                {...register(`exercises.${index}.sets.${i}.${field}`)}
              />
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${which} of ${name}`}
              disabled={rows.length === 1}
              onClick={() => onRemove(i)}
            >
              <X strokeWidth={1.75} />
            </Button>
          </div>
        );
      })}
    </div>
  );
}

/** Another working set like the last one, at the end. */
export const addSet = (sets: DraftSet[]): DraftSet[] => {
  const last = sets.findLast((s) => !s.warmup) ?? sets.at(-1);
  return [...sets, { ...(last ?? { kg: "", reps: "10", seconds: "" }), warmup: false }];
};

/** A warm-up after the other warm-ups, with the reps of the first working set and no weight. */
export const addWarmup = (sets: DraftSet[]): DraftSet[] => {
  const at = sets.filter((s) => s.warmup).length;
  const like = sets[at] ?? sets[0];
  const warmup = { warmup: true, kg: "", reps: like?.reps ?? "10", seconds: like?.seconds ?? "" };
  return [...sets.slice(0, at), warmup, ...sets.slice(at)];
};
