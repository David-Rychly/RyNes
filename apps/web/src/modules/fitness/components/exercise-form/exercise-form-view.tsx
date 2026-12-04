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

/** The exercise fields and buttons. Kept apart from the form's state so stories can show every state. */
export function ExerciseFormView({
  draft,
  movements,
  onChange,
  isEditing,
  error,
  pending,
  confirmRemove = false,
  onRemove,
  onCancel,
}: {
  draft: ExerciseDraft;
  movements: string[];
  onChange: (patch: Partial<ExerciseDraft>) => void;
  isEditing: boolean;
  error: string | null;
  pending: boolean;
  confirmRemove?: boolean;
  onRemove?: () => void;
  onCancel?: () => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit exercise" : "New exercise"}</DialogTitle>
        <DialogDescription>The whole family shares this list.</DialogDescription>
      </DialogHeader>
      <Field id="exercise-name" label="Name">
        <Input
          id="exercise-name"
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="e.g. Dumbbell shoulder press"
          maxLength={80}
        />
      </Field>
      <MuscleFields draft={draft} onChange={onChange} />
      <KindFields draft={draft} movements={movements} onChange={onChange} />
      <Field id="exercise-description" label="How to do it" optional>
        <Textarea
          id="exercise-description"
          rows={3}
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          maxLength={1000}
        />
      </Field>
      <GuideField draft={draft} onChange={onChange} />
      <MediaFields draft={draft} onChange={onChange} />
      {error ? <ErrorLine>{error}</ErrorLine> : null}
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
