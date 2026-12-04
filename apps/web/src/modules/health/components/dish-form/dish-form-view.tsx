import { useFormContext } from "react-hook-form";
import { Button } from "@repo/ui/components/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import type { DishDraft } from "../../lib";
import { CookingFields } from "./cooking-fields";
import { NumberFields } from "./number-fields";

/** The dish fields and buttons, read from the surrounding form. */
export function DishFormView({
  isEditing,
  pending,
  confirmRemove,
  onRemove,
  onCancel,
}: {
  isEditing: boolean;
  pending: boolean;
  confirmRemove: boolean;
  onRemove: () => void;
  onCancel: () => void;
}) {
  const { register, formState } = useFormContext<DishDraft>();
  const { errors } = formState;
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit dish" : "New dish"}</DialogTitle>
        <DialogDescription>Numbers are for one portion.</DialogDescription>
      </DialogHeader>
      <Field id="dish-name" label="Name" error={errors.name?.message}>
        <Input
          id="dish-name"
          placeholder="e.g. Red lentil soup"
          aria-invalid={!!errors.name || undefined}
          aria-describedby={errors.name ? "dish-name-error" : undefined}
          {...register("name")}
        />
      </Field>
      <NumberFields />
      <CookingFields />
      <Field id="dish-notes" label="Ingredients and how" optional error={errors.notes?.message}>
        <Textarea
          id="dish-notes"
          rows={3}
          aria-invalid={!!errors.notes || undefined}
          aria-describedby={errors.notes ? "dish-notes-error" : undefined}
          {...register("notes")}
        />
      </Field>
      {!pending && errors.root ? <ErrorLine>{errors.root.message}</ErrorLine> : null}
      {confirmRemove ? (
        <p className="type-small text-muted-foreground">
          It also leaves the plan from today on. Past days keep it.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {isEditing ? (
          <Button
            type="button"
            variant="destructive"
            onClick={onRemove}
            disabled={pending}
            className="mr-auto"
          >
            {confirmRemove ? "Yes, remove it" : "Remove"}
          </Button>
        ) : null}
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : isEditing ? "Save dish" : "Add dish"}
        </Button>
      </div>
    </div>
  );
}
