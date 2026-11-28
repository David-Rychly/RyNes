import { Button } from "@repo/ui/components/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import type { DishDraft } from "../../lib";
import { CookingFields } from "./cooking-fields";
import { NumberFields } from "./number-fields";

/** The dish fields and buttons. Kept apart from the form's state so stories can show every state. */
export function DishFormView({
  draft,
  onChange,
  isEditing,
  error,
  pending,
  confirmRemove = false,
  onRemove,
  onCancel,
}: {
  draft: DishDraft;
  onChange: (patch: Partial<DishDraft>) => void;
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
        <DialogTitle>{isEditing ? "Edit dish" : "New dish"}</DialogTitle>
        <DialogDescription>Numbers are for one portion.</DialogDescription>
      </DialogHeader>
      <Field id="dish-name" label="Name">
        <Input
          id="dish-name"
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="e.g. Red lentil soup"
          maxLength={80}
        />
      </Field>
      <NumberFields draft={draft} onChange={onChange} />
      <CookingFields draft={draft} onChange={onChange} />
      <Field id="dish-notes" label="Ingredients and how" optional>
        <Textarea
          id="dish-notes"
          rows={3}
          value={draft.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          maxLength={500}
        />
      </Field>
      {error ? <ErrorLine>{error}</ErrorLine> : null}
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
