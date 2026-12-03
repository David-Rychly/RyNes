import { Trash2 } from "lucide-react";
import type { Outcome } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { Field } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { OUTCOME_OPTIONS } from "../../constants";
import type { EventDraft } from "../../lib";

/** One step: when, how it ended, and what happened. */
export function StepRow({
  step,
  onChange,
  onRemove,
}: {
  step: EventDraft;
  onChange: (patch: Partial<EventDraft>) => void;
  onRemove: () => void;
}) {
  const id = `step-${step.key}`;
  return (
    <li className="flex flex-col gap-2 rounded-md bg-card p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id={`${id}-day`} label="Date">
            <Input
              id={`${id}-day`}
              type="date"
              value={step.day}
              onChange={(e) => onChange({ day: e.target.value })}
            />
          </Field>
        </div>
        <div className="min-w-0 flex-1">
          <SelectField
            id={`${id}-outcome`}
            label="Outcome"
            value={step.outcome}
            options={OUTCOME_OPTIONS}
            onChange={(outcome) => onChange({ outcome: outcome as Outcome })}
          />
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove this step" title="Remove this step">
          <Trash2 strokeWidth={1.75} />
        </Button>
      </div>
      <label htmlFor={`${id}-description`} className="sr-only">
        What happened
      </label>
      <Textarea
        id={`${id}-description`}
        rows={2}
        className="min-h-0"
        value={step.description}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder="What happened, e.g. call with the recruiter"
        maxLength={300}
      />
    </li>
  );
}
