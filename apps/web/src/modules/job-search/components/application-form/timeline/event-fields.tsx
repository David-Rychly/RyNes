import { Controller, useFormContext } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { Field } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { OUTCOME_OPTIONS } from "../../../constants";
import type { ApplicationDraft } from "../../../lib";
import { invalid } from "../invalid";

/** What an event is made of: when, how it ended, what happened and the detail, such as an email's text. */
export function EventFields({
  index,
  field,
  autoFocus,
  onRemove,
}: {
  index: number;
  /** A prefix for the ids, stable while events come and go. */
  field: string;
  autoFocus: boolean;
  onRemove: () => void;
}) {
  const { register, control, formState } = useFormContext<ApplicationDraft>();
  const errors = formState.errors.events?.[index];
  return (
    <div className="flex flex-col gap-3 rounded-md bg-card p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id={`${field}-day`} label="Date" error={errors?.day?.message}>
            <Input id={`${field}-day`} type="date" {...invalid(`${field}-day`, errors?.day)} {...register(`events.${index}.day`)} />
          </Field>
        </div>
        <div className="min-w-0 flex-1">
          <Controller
            control={control}
            name={`events.${index}.outcome`}
            render={({ field: o }) => (
              <SelectField id={`${field}-outcome`} label="Outcome" value={o.value} options={OUTCOME_OPTIONS} onChange={o.onChange} />
            )}
          />
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove this event" title="Remove this event">
          <Trash2 strokeWidth={1.75} />
        </Button>
      </div>
      <Field id={`${field}-description`} label="What happened" error={errors?.description?.message}>
        <Textarea
          id={`${field}-description`}
          rows={2}
          className="min-h-0"
          autoFocus={autoFocus}
          placeholder="e.g. call with the recruiter"
          {...invalid(`${field}-description`, errors?.description)}
          {...register(`events.${index}.description`)}
        />
      </Field>
      <Field id={`${field}-detail`} label="Detail" optional error={errors?.detail?.message}>
        <Textarea
          id={`${field}-detail`}
          rows={4}
          placeholder="e.g. paste the email you received"
          {...invalid(`${field}-detail`, errors?.detail)}
          {...register(`events.${index}.detail`)}
        />
      </Field>
    </div>
  );
}
