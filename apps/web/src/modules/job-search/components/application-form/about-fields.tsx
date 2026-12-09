import { useFormContext } from "react-hook-form";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { Field } from "@/components/form/field";
import type { ApplicationDraft } from "../../lib";
import { invalid } from "./invalid";

/** A short description of the job and a free note, under the details. */
export function AboutFields() {
  const { register, formState } = useFormContext<ApplicationDraft>();
  const { errors } = formState;
  return (
    <>
      <Field id="application-description" label="Short description" optional error={errors.description?.message}>
        <Input
          id="application-description"
          placeholder="e.g. Senior frontend, guest journey team"
          {...invalid("application-description", errors.description)}
          {...register("description")}
        />
      </Field>
      <Field id="application-note" label="Note" optional error={errors.note?.message}>
        <Textarea
          id="application-note"
          rows={3}
          placeholder="Anything to remember, e.g. salary range, who referred you"
          {...invalid("application-note", errors.note)}
          {...register("note")}
        />
      </Field>
    </>
  );
}
