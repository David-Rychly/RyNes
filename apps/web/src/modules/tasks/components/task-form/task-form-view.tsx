import type { TaskPerson } from "@repo/shared/tasks";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Switch } from "@repo/ui/components/switch";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import { DetailsFields } from "./details-fields";
import type { DraftFieldsProps } from "./draft";
import { PlanningFields } from "./planning-fields";
import { TaskFormFooter } from "./task-form-footer";

/** The task fields. Kept apart from the dialog's state so stories can show every state. */
export function TaskFormView({
  draft,
  onChange,
  people,
  isEditing,
  error,
  pending,
  confirmDelete = false,
  onDelete,
  onCancel,
}: DraftFieldsProps & {
  people: TaskPerson[];
  isEditing: boolean;
  error: string | null;
  pending: boolean;
  confirmDelete?: boolean;
  onDelete?: () => void;
  onCancel?: () => void;
}) {
  const titleError = error && !draft.title.trim() ? error : null;
  const otherError = error && !titleError ? error : null;

  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {isEditing ? "Change anything, or tick it off from the list." : "What needs doing, and who can do it."}
        </DialogDescription>
      </DialogHeader>

      <Field id="task-title" label="Title">
        <Input
          id="task-title"
          value={draft.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g. Fix the dripping tap"
          maxLength={120}
          aria-invalid={titleError ? true : undefined}
          aria-describedby={titleError ? "task-title-error" : undefined}
        />
        {titleError ? <ErrorLine id="task-title-error">{titleError}</ErrorLine> : null}
      </Field>

      <Field id="task-description" label="Description" optional>
        <Textarea
          id="task-description"
          rows={3}
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Anything that helps whoever picks it up"
          maxLength={1000}
        />
      </Field>

      <DetailsFields draft={draft} onChange={onChange} people={people} />
      <PlanningFields draft={draft} onChange={onChange} />

      <div className="flex items-start gap-3 rounded-md bg-secondary p-3">
        <Switch
          id="task-can-do-now"
          checked={draft.canDoNow}
          onCheckedChange={(canDoNow) => onChange({ canDoNow })}
          aria-describedby="task-can-do-now-hint"
          className="mt-0.5"
        />
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="task-can-do-now">Can be done now</Label>
          <p id="task-can-do-now-hint" className="type-small text-muted-foreground">
            Turn off for tasks waiting on something, like spring or a delivery. They stay on the list but are never
            picked.
          </p>
        </div>
      </div>

      {otherError ? <ErrorLine>{otherError}</ErrorLine> : null}

      <TaskFormFooter
        isEditing={isEditing}
        pending={pending}
        confirmDelete={confirmDelete}
        onDelete={onDelete}
        onCancel={onCancel}
      />
    </div>
  );
}
