import { ArrowLeftRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EQUIPMENT_LABEL, SET_FIELDS } from "../../constants";
import type { LiveExercise as Live, LiveSet } from "../../lib";
import { GuideThumb } from "../guide-thumb";
import { ExerciseTools } from "./exercise-tools";
import { LiveSetRow } from "./live-set-row";
import { useTyping } from "./use-typing";

export type LiveExerciseHandlers = {
  onSet: (i: number, patch: Partial<LiveSet>) => void;
  onToggle: (i: number) => void;
  onRemoveSet: (i: number) => void;
  onAddSet: () => void;
  onSwap: () => void;
  onRemove: () => void;
  onRest: (seconds: number) => void;
};

/** One exercise of the workout: its drawing, swap and remove, its sets beside last time's, and a button for one more. */
export function LiveExercise({ live, ...on }: { live: Live } & LiveExerciseHandlers) {
  const { exercise, sets, last } = live;
  const [typing, setTyping] = useTyping(exercise.id);
  const meta = [EQUIPMENT_LABEL[exercise.equipment]];
  if (live.swappedFrom) meta.push(`instead of ${live.swappedFrom.name.toLowerCase()}`);
  let n = 0;

  return (
    <Card variant="side" className="gap-3 p-card" role="group" aria-label={exercise.name}>
      <div className="flex items-start gap-1">
        <GuideThumb slug={exercise.guide} size="lg" className="mr-2" />
        <div className="min-w-0 flex-1">
          <h2 className="type-h3">{exercise.name}</h2>
          <p className="type-small text-muted-foreground">{meta.join(", ")}</p>
          <div className="mt-2">
            <ExerciseTools live={live} onRest={on.onRest} typing={typing} onTyping={setTyping} />
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Swap ${exercise.name}`}
          onClick={on.onSwap}
        >
          <ArrowLeftRight strokeWidth={1.75} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove ${exercise.name}`}
          onClick={on.onRemove}
        >
          <Trash2 strokeWidth={1.75} />
        </Button>
      </div>
      <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_2.75rem_2.25rem] items-center gap-x-2 gap-y-2">
        <span aria-hidden className="type-small text-center font-semibold text-subtle">
          Set
        </span>
        <span aria-hidden className="type-small font-semibold text-subtle">
          Last
        </span>
        {SET_FIELDS[exercise.tracking].map((f) => (
          <span key={f.field} aria-hidden className="type-small font-semibold text-subtle">
            {f.label}
          </span>
        ))}
        <span />
        <span />
        {sets.map((set, i) => (
          <LiveSetRow
            key={i}
            name={exercise.name}
            label={set.warmup ? "W" : String(++n)}
            set={set}
            last={last[i]}
            tracking={exercise.tracking}
            equipment={exercise.equipment}
            typing={typing}
            onChange={(patch) => on.onSet(i, patch)}
            onToggle={() => on.onToggle(i)}
            onRemove={() => on.onRemoveSet(i)}
          />
        ))}
      </div>
      <Button type="button" variant="secondary" onClick={on.onAddSet}>
        <Plus strokeWidth={1.75} />
        Add set
      </Button>
    </Card>
  );
}
