import type { TaskStatus } from "@repo/shared/tasks";
import { Input } from "@repo/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { DIFFICULTY, IMPORTANCE, STATUS_LABEL } from "../../lib";
import type { DraftFieldsProps } from "./draft";

/** Importance and difficulty, then deadline and status. */
export function PlanningFields({ draft, onChange }: DraftFieldsProps) {
  return (
    <>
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
          <Select
            items={STATUS_LABEL}
            value={draft.status}
            onValueChange={(v) => onChange({ status: v as TaskStatus })}
          >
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
    </>
  );
}
