import { useFormContext } from "react-hook-form";
import { Card } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { TemplateDraft } from "../../lib";

/** The template's name and note. */
export function TemplateFields() {
  const { register, formState } = useFormContext<TemplateDraft>();
  const { name, note } = formState.errors;
  return (
    <Card className="gap-4 p-card">
      <Field id="template-name" label="Name" error={name?.message}>
        <Input
          id="template-name"
          placeholder="e.g. Full body A"
          aria-invalid={!!name || undefined}
          aria-describedby={name ? "template-name-error" : undefined}
          {...register("name")}
        />
      </Field>
      <Field id="template-note" label="Note" optional error={note?.message}>
        <Input
          id="template-note"
          placeholder="Anything to remember"
          aria-invalid={!!note || undefined}
          aria-describedby={note ? "template-note-error" : undefined}
          {...register("note")}
        />
      </Field>
    </Card>
  );
}
