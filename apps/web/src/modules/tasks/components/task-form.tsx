"use client";

import { useState, useTransition, type ReactNode } from "react";
import { CircleX, Trash2 } from "lucide-react";
import type { Task, TaskInput, TaskPerson, TaskStatus, TaskType } from "@repo/shared/tasks";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Switch } from "@repo/ui/components/switch";
import { Textarea } from "@repo/ui/components/textarea";
import { cn } from "@repo/ui/lib/utils";
import type { TaskActionResult } from "../actions";
import { blankTask, DIFFICULTY, IMPORTANCE, STATUS_LABEL, TASK_TYPES, toInput, TYPE_LABEL } from "../lib";

/** The form as typed: minutes stays text so the field can be cleared while typing. */
export type TaskDraft = Omit<TaskInput, "minutes"> & { minutes: string };

const toDraft = (input: TaskInput): TaskDraft => ({ ...input, minutes: String(input.minutes) });

/** Adds a task (`task` null) or edits one. The form is mounted only while open, so it starts clean every time. */
export function TaskDialog({
  open,
  onOpenChange,
  task,
  people,
  onSave,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  people: TaskPerson[];
  onSave: (id: string | null, input: TaskInput) => Promise<TaskActionResult>;
  onDelete: (id: string) => Promise<TaskActionResult>;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {open ? (
          <TaskForm
            key={task?.id ?? "new"}
            task={task}
            people={people}
            onSave={onSave}
            onDelete={onDelete}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({
  task,
  people,
  onSave,
  onDelete,
  onDone,
}: {
  task: Task | null;
  people: TaskPerson[];
  onSave: (id: string | null, input: TaskInput) => Promise<TaskActionResult>;
  onDelete: (id: string) => Promise<TaskActionResult>;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState(() => toDraft(task ? toInput(task) : blankTask()));
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    if (!draft.title.trim()) {
      setError("Give the task a name.");
      return;
    }
    const minutes = Math.max(5, Math.round(Number(draft.minutes) || 0));
    startTransition(async () => {
      const result = await onSave(task?.id ?? null, { ...draft, title: draft.title.trim(), minutes });
      if (result.status === "failed") setError(result.error);
      else onDone();
    });
  }

  function remove() {
    if (!task) return;
    startTransition(async () => {
      const result = await onDelete(task.id);
      if (result.status === "failed") setError(result.error);
      else onDone();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <TaskFormView
        draft={draft}
        onChange={(patch) => {
          setDraft((d) => ({ ...d, ...patch }));
          if (patch.title?.trim()) setError(null);
        }}
        people={people}
        isEditing={task !== null}
        error={error}
        pending={pending}
        confirmDelete={confirmDelete}
        onDelete={() => (confirmDelete ? remove() : setConfirmDelete(true))}
        onCancel={onDone}
      />
    </form>
  );
}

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
}: {
  draft: TaskDraft;
  onChange: (patch: Partial<TaskDraft>) => void;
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Field id="task-type" label="Type">
          <Select value={draft.type} onValueChange={(v) => onChange({ type: v as TaskType })}>
            <SelectTrigger id="task-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TASK_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {TYPE_LABEL[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="task-who" label="Who can do it">
          <Select
            value={draft.assigneeId ?? "any"}
            onValueChange={(v) => onChange({ assigneeId: v === "any" ? null : v })}
          >
            <SelectTrigger id="task-who" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {people.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
              {draft.assigneeId && !people.some((p) => p.id === draft.assigneeId) ? (
                <SelectItem value={draft.assigneeId}>Someone else</SelectItem>
              ) : null}
            </SelectContent>
          </Select>
        </Field>
        <Field id="task-minutes" label="Time estimate">
          <div className="flex items-center gap-2">
            <Input
              id="task-minutes"
              type="number"
              inputMode="numeric"
              min={5}
              step={5}
              value={draft.minutes}
              onChange={(e) => onChange({ minutes: e.target.value })}
              aria-describedby="task-minutes-unit"
              className="type-num text-[15px]"
            />
            <span id="task-minutes-unit" className="text-muted-foreground">
              min
            </span>
          </div>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Segmented
          id="task-importance"
          label="Importance"
          options={IMPORTANCE}
          value={draft.importance}
          onChange={(importance) => onChange({ importance })}
        />
        <Segmented
          id="task-difficulty"
          label="Difficulty"
          options={DIFFICULTY}
          value={draft.difficulty}
          onChange={(difficulty) => onChange({ difficulty })}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="task-deadline" label="Deadline" optional>
          <Input
            id="task-deadline"
            type="date"
            value={draft.deadline ?? ""}
            onChange={(e) => onChange({ deadline: e.target.value || null })}
          />
        </Field>
        <Field id="task-status" label="Status">
          <Select value={draft.status} onValueChange={(v) => onChange({ status: v as TaskStatus })}>
            <SelectTrigger id="task-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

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

      <DialogFooter className="flex-wrap items-center gap-3 sm:justify-between">
        <div>
          {isEditing && onDelete ? (
            <Button type="button" variant="destructive" onClick={onDelete} disabled={pending}>
              <Trash2 strokeWidth={1.75} />
              {confirmDelete ? "Yes, delete it" : "Delete task"}
            </Button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save task"}
          </Button>
        </div>
      </DialogFooter>
      {confirmDelete ? (
        <p role="status" className="type-small text-muted-foreground">
          It goes from the list for good. Anything already ticked off still counts towards the streak.
        </p>
      ) : null}
    </div>
  );
}

function Field({ id, label, optional, children }: { id: string; label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label}
        {optional ? <span className="font-normal text-muted-foreground">(optional)</span> : null}
      </Label>
      {children}
    </div>
  );
}

function ErrorLine({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="type-small inline-flex items-start gap-1.5 text-destructive">
      <CircleX aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
      {children}
    </p>
  );
}

/** Three choices side by side, like Low / Medium / High. */
function Segmented<K extends string>({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: Record<K, { label: string }>;
  value: K;
  onChange: (value: K) => void;
}) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="text-sm leading-none font-medium">
        {label}
      </span>
      <div className="grid grid-cols-3 gap-1 rounded-md border border-input bg-secondary p-1">
        {(Object.keys(options) as K[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={value === k}
            onClick={() => onChange(k)}
            className={cn(
              "h-9 cursor-pointer rounded-sm font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              value === k ? "bg-surface-3 text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {options[k].label}
          </button>
        ))}
      </div>
    </div>
  );
}
