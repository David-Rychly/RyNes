import { useFormContext } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { ApplicationDraft } from "../../lib";
import { invalid } from "./invalid";

/** One person: name, then email, phone, position and company. `id` is the field array's, stable while people come and go. */
export function ContactRow({ index, id, onRemove }: { index: number; id: string; onRemove: () => void }) {
  const { register, formState } = useFormContext<ApplicationDraft>();
  const errors = formState.errors.contacts?.[index];
  const field = `contact-${id}`;
  return (
    <li className="flex flex-col gap-3 rounded-md bg-card p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id={`${field}-name`} label="Name" error={errors?.name?.message}>
            <Input id={`${field}-name`} {...invalid(`${field}-name`, errors?.name)} {...register(`contacts.${index}.name`)} />
          </Field>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove this contact" title="Remove this contact">
          <Trash2 strokeWidth={1.75} />
        </Button>
      </div>
      <Field id={`${field}-email`} label="Email" optional error={errors?.email?.message}>
        <Input
          id={`${field}-email`}
          type="email"
          autoComplete="off"
          {...invalid(`${field}-email`, errors?.email)}
          {...register(`contacts.${index}.email`)}
        />
      </Field>
      <Field id={`${field}-phone`} label="Phone" optional error={errors?.phone?.message}>
        <Input
          id={`${field}-phone`}
          type="tel"
          autoComplete="off"
          {...invalid(`${field}-phone`, errors?.phone)}
          {...register(`contacts.${index}.phone`)}
        />
      </Field>
      <Field id={`${field}-role`} label="Position" optional error={errors?.role?.message}>
        <Input
          id={`${field}-role`}
          placeholder="e.g. Recruiter"
          {...invalid(`${field}-role`, errors?.role)}
          {...register(`contacts.${index}.role`)}
        />
      </Field>
      <Field id={`${field}-company`} label="Company" optional error={errors?.company?.message}>
        <Input
          id={`${field}-company`}
          placeholder="Only if it isn't the one hiring, e.g. an agency"
          {...invalid(`${field}-company`, errors?.company)}
          {...register(`contacts.${index}.company`)}
        />
      </Field>
    </li>
  );
}
