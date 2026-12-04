import { Controller, useFormContext } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { OUTCOME_OPTIONS } from "../../constants";
import type { ApplicationDraft } from "../../lib";

/** One step: when, how it ended, and what happened. `id` is the field array's, stable while steps come and go. */
export function StepRow({ index, id, onRemove }: { index: number; id: string; onRemove: () => void }) {
  const { register, control, formState } = useFormContext<ApplicationDraft>();
  const errors = formState.errors.events?.[index];
  const field = `step-${id}`;
  return (
    <li className="flex flex-col gap-2 rounded-md bg-card p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id={`${field}-day`} label="Date">
            <Input
              id={`${field}-day`}
              type="date"
              aria-invalid={!!errors?.day || undefined}
              aria-describedby={errors?.day ? `${field}-day-error` : undefined}
              {...register(`events.${index}.day`)}
            />
          </Field>
        </div>
        <div className="min-w-0 flex-1">
          <Controller
            control={control}
            name={`events.${index}.outcome`}
            render={({ field: outcome }) => (
              <SelectField
                id={`${field}-outcome`}
                label="Outcome"
                value={outcome.value}
                options={OUTCOME_OPTIONS}
                onChange={outcome.onChange}
              />
            )}
          />
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove this step" title="Remove this step">
          <Trash2 strokeWidth={1.75} />
        </Button>
      </div>
      {errors?.day ? <ErrorLine id={`${field}-day-error`}>{errors.day.message}</ErrorLine> : null}
      <label htmlFor={`${field}-description`} className="sr-only">
        What happened
      </label>
      <Textarea
        id={`${field}-description`}
        rows={2}
        className="min-h-0"
        placeholder="What happened, e.g. call with the recruiter"
        aria-invalid={!!errors?.description || undefined}
        aria-describedby={errors?.description ? `${field}-description-error` : undefined}
        {...register(`events.${index}.description`)}
      />
      {errors?.description ? (
        <ErrorLine id={`${field}-description-error`}>{errors.description.message}</ErrorLine>
      ) : null}
    </li>
  );
}
