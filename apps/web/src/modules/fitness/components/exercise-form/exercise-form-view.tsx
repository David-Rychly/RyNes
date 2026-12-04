import { useFormContext } from "react-hook-form";
import { Button } from "@repo/ui/components/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import type { ExerciseDraft } from "../../lib";
import { GuideField } from "./guide-field";
import { KindFields } from "./kind-fields";
import { MediaFields } from "./media-fields";
import { MuscleFields } from "./muscle-fields";

const invalid = (id: string, error?: { message?: string }) => ({
  "aria-invalid": !!error || undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

/** The exercise fields and buttons, read from the surrounding form. */
export function ExerciseFormView({
  movements,
  isEditing,
  pending,
  confirmRemove,
  onRemove,
  onCancel,
}: {
  movements: string[];
  isEditing: boolean;
  pending: boolean;
  confirmRemove: boolean;
  onRemove: () => void;
  onCancel: () => void;
}) {
  const { register, formState } = useFormContext<ExerciseDraft>();
  const { errors } = formState;
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit exercise" : "New exercise"}</DialogTitle>
        <DialogDescription>The whole family shares this list.</DialogDescription>
      </DialogHeader>
      <Field id="exercise-name" label="Name" error={errors.name?.message}>
        <Input
          id="exercise-name"
          placeholder="e.g. Dumbbell shoulder press"
          {...invalid("exercise-name", errors.name)}
          {...register("name")}
        />
      </Field>
      <MuscleFields />
      <KindFields movements={movements} />
      <Field id="exercise-description" label="How to do it" optional error={errors.description?.message}>
        <Textarea
          id="exercise-description"
          rows={3}
          {...invalid("exercise-description", errors.description)}
          {...register("description")}
        />
      </Field>
      <GuideField />
      <MediaFields />
      {!pending && errors.root ? <ErrorLine>{errors.root.message}</ErrorLine> : null}
      {confirmRemove ? (
        <p className="type-small text-muted-foreground">
          It leaves the list and the templates. Past workouts keep it.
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
          {pending ? "Saving…" : isEditing ? "Save exercise" : "Add exercise"}
        </Button>
      </div>
    </div>
  );
}
