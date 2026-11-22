import type { TaskInput } from "@repo/shared/tasks";

/** The form as typed: minutes stays text so the field can be cleared while typing. */
export type TaskDraft = Omit<TaskInput, "minutes"> & { minutes: string };

/** What every group of fields gets: the draft and a way to change part of it. */
export type DraftFieldsProps = {
  draft: TaskDraft;
  onChange: (patch: Partial<TaskDraft>) => void;
};

export const toDraft = (input: TaskInput): TaskDraft => ({ ...input, minutes: String(input.minutes) });
