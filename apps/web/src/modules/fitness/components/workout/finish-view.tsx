"use client";

import { useState, useTransition } from "react";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import { doneExercises, templateChanges, workoutTotals, type WorkoutDraft } from "../../lib";
import { TemplateChoice } from "./template-choice";

/** After Finish: what was done, whether to update the template, a note, then save. */
export function FinishView({
  draft,
  now,
  onNote,
  onBack,
  onSave,
}: {
  draft: WorkoutDraft;
  now: number;
  onNote: (note: string) => void;
  onBack: () => void;
  /** Saves the workout (and the template when `update`); the error to show, or null when it went through. */
  onSave: (update: boolean) => Promise<string | null>;
}) {
  const totals = workoutTotals(draft, new Date(now));
  const changes = templateChanges(draft);
  const nothingDone = doneExercises(draft).length === 0;
  const [update, setUpdate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const stats = [
    { value: `${totals.minutes} min`, label: "time" },
    { value: String(totals.sets), label: totals.sets === 1 ? "set" : "sets" },
    { value: totals.kg.toLocaleString("cs-CZ"), label: "kg lifted" },
  ];

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      <h1 className="type-h1">{draft.name} done</h1>
      <Card className="grid grid-cols-3 gap-3 p-card">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="type-stat">{s.value}</div>
            <div className="type-small text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </Card>
      {changes.length && draft.plan ? (
        <TemplateChoice
          name={draft.plan.name}
          changes={changes}
          update={update}
          onChange={setUpdate}
        />
      ) : null}
      <Card variant="side" className="p-card">
        <Field id="workout-note" label="Note for next time" optional>
          <Textarea
            id="workout-note"
            rows={3}
            value={draft.note}
            maxLength={1000}
            placeholder="Left shoulder felt tight on the press"
            onChange={(e) => onNote(e.target.value)}
          />
        </Field>
      </Card>
      {nothingDone ? <ErrorLine>Tick at least one set done before saving.</ErrorLine> : null}
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className="mr-auto"
          disabled={pending}
          onClick={onBack}
        >
          Back to the workout
        </Button>
        <Button
          type="button"
          disabled={pending || nothingDone}
          onClick={() => startTransition(async () => setError(await onSave(update)))}
        >
          {pending ? "Saving…" : "Save workout"}
        </Button>
      </div>
    </div>
  );
}
