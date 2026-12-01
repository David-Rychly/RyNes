import { Dumbbell } from "lucide-react";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { SupersetList } from "../superset-list";
import { PlannedExercise } from "./planned-exercise";
import type { TemplateDraftState } from "./use-template-draft";

/** The template's exercises in order, with a count of exercises and working sets. */
export function PlannedList({ state }: { state: TemplateDraftState }) {
  const list = state.draft.exercises;
  const sets = list.reduce((n, e) => n + e.sets.filter((s) => !s.warmup).length, 0);

  return (
    <section aria-labelledby="planned-title" className="flex flex-col gap-stack">
      <div className="flex items-baseline justify-between gap-3 pt-2">
        <h2 id="planned-title" className="type-h2">
          Exercises
        </h2>
        {list.length ? (
          <span className="type-small text-muted-foreground">
            {list.length} {list.length === 1 ? "exercise" : "exercises"}, {sets}{" "}
            {sets === 1 ? "set" : "sets"}
          </span>
        ) : null}
      </div>
      {list.length === 0 ? (
        <Card variant="side">
          <EmptyState
            icon={<Dumbbell />}
            title="No exercises yet"
            description="Add the exercises you do on this day, in the order you do them."
          />
        </Card>
      ) : (
        <SupersetList
          items={list.map((e) => ({ ...e, name: e.exercise.name }))}
          onLink={state.link}
          render={(planned, i) => (
            <PlannedExercise
              key={planned.key}
              planned={planned}
              open={state.open === planned.key}
              isFirst={i === 0}
              isLast={i === list.length - 1}
              onToggle={() => state.toggle(planned.key)}
              onChange={(patch) => state.update(planned.key, patch)}
              onMove={(by) => state.move(planned.key, by)}
              onRemove={() => state.remove(planned.key)}
            />
          )}
        />
      )}
    </section>
  );
}
