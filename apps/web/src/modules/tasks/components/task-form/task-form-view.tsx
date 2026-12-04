import { Controller, useFormContext } from "react-hook-form";
import type { TaskInput, TaskPerson } from "@repo/shared/tasks";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Switch } from "@repo/ui/components/switch";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import { DetailsFields } from "./details-fields";
import { PlanningFields } from "./planning-fields";
import { TaskFormFooter } from "./task-form-footer";

/** The task fields, read from the surrounding form. */
export function TaskFormView({
  people,
  isEditing,
  pending,
  confirmDelete,
  onDelete,
  onCancel,
}: {
  people: TaskPerson[];
  isEditing: boolean;
  pending: boolean;
  confirmDelete: boolean;
  onDelete: () => void;
  onCancel: () => void;
}) {
  const { register, control, formState } = useFormContext<TaskInput>();
  const { errors } = formState;
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {isEditing ? "Change anything, or tick it off from the list." : "What needs doing, and who can do it."}
        </DialogDescription>
      </DialogHeader>
      <Field id="task-title" label="Title" error={errors.title?.message}>
        <Input
          id="task-title"
          placeholder="e.g. Fix the dripping tap"
          aria-invalid={!!errors.title || undefined}
          aria-describedby={errors.title ? "task-title-error" : undefined}
          {...register("title")}
        />
      </Field>
      <Field id="task-description" label="Description" optional error={errors.description?.message}>
        <Textarea
          id="task-description"
          rows={3}
          placeholder="Anything that helps whoever picks it up"
          aria-invalid={!!errors.description || undefined}
          aria-describedby={errors.description ? "task-description-error" : undefined}
          {...register("description")}
        />
      </Field>
      <DetailsFields people={people} />
      <PlanningFields />
      <div className="flex items-start gap-3 rounded-md bg-secondary p-3">
        <Controller
          control={control}
          name="canDoNow"
          render={({ field }) => (
            <Switch
              id="task-can-do-now"
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-describedby="task-can-do-now-hint"
              className="mt-0.5"
            />
          )}
        />
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="task-can-do-now">Can be done now</Label>
          <p id="task-can-do-now-hint" className="type-small text-muted-foreground">
            Turn off for tasks waiting on something, like spring or a delivery. They stay on the list but are never
            picked.
          </p>
        </div>
      </div>
      {!pending && errors.root ? <ErrorLine>{errors.root.message}</ErrorLine> : null}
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
