import { useWatch } from "react-hook-form";
import { Dumbbell } from "lucide-react";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import type { TemplateDraft } from "../../lib";
import { SupersetList } from "../superset-list";
import { PlannedExercise } from "./planned-exercise";
import type { TemplateEditorState } from "./use-template-form";

/** The template's exercises in order, with a count of exercises and working sets. */
export function PlannedList({ editor }: { editor: TemplateEditorState }) {
  const { fields } = editor;
  const list = useWatch<TemplateDraft, "exercises">({ name: "exercises" });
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
      {fields.length === 0 ? (
        <Card variant="side">
          <EmptyState
            icon={<Dumbbell />}
            title="No exercises yet"
            description="Add the exercises you do on this day, in the order you do them."
          />
        </Card>
      ) : (
        <SupersetList
          items={fields.map((f) => ({ ...f, name: f.exercise.name }))}
          onLink={editor.link}
          render={(planned, i) => (
            <PlannedExercise
              key={planned.id}
              index={i}
              open={editor.open === planned.key}
              isFirst={i === 0}
              isLast={i === fields.length - 1}
              onToggle={() => editor.toggle(planned.key)}
              onMove={(by) => editor.move(planned.key, by)}
              onRemove={() => editor.remove(planned.key)}
            />
          )}
        />
      )}
    </section>
  );
}
