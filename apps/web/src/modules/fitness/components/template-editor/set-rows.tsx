import { X } from "lucide-react";
import type { Tracking } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import type { DraftSet } from "../../lib";

/** The two numbers a set shows, by what the exercise tracks. */
const COLUMNS: Record<
  Tracking,
  [keyof DraftSet & string, string, keyof DraftSet & string, string]
> = {
  weight: ["kg", "kg", "reps", "Reps"],
  bodyweight: ["reps", "Reps", "kg", "+kg"],
  time: ["seconds", "Seconds", "kg", "+kg"],
};

/** The planned sets as a small table of fields, warm-ups marked W. */
export function SetRows({
  name,
  tracking,
  sets,
  onChange,
}: {
  /** The exercise's name, for the fields' labels. */
  name: string;
  tracking: Tracking;
  sets: DraftSet[];
  onChange: (sets: DraftSet[]) => void;
}) {
  const [first, firstLabel, second, secondLabel] = COLUMNS[tracking];
  const set = (i: number, patch: Partial<DraftSet>) =>
    onChange(sets.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  let working = 0;

  return (
    <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] items-center gap-2">
      <span className="type-small text-center font-semibold text-subtle">Set</span>
      <span className="type-small font-semibold text-subtle">{firstLabel}</span>
      <span className="type-small font-semibold text-subtle">{secondLabel}</span>
      <span />
      {sets.map((s, i) => {
        const label = s.warmup ? "W" : String(++working);
        const which = s.warmup ? `warm-up set` : `set ${label}`;
        return (
          <div key={i} className="contents">
            <span className="type-num text-center text-muted-foreground">{label}</span>
            {[first, second].map((field, col) => (
              <Input
                key={field}
                inputMode={field === "kg" ? "decimal" : "numeric"}
                aria-label={`${col === 0 ? firstLabel : secondLabel}, ${which} of ${name}`}
                value={String(s[field])}
                onChange={(e) => set(i, { [field]: e.target.value })}
                className="type-num"
              />
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${which} of ${name}`}
              disabled={sets.length === 1}
              onClick={() => onChange(sets.filter((_, j) => j !== i))}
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
