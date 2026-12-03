import type { TaskPerson, TaskType } from "@repo/shared/tasks";
import { Input } from "@repo/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Field } from "@/components/form/field";
import { TASK_TYPES, TYPE_LABEL } from "../../lib";
import type { DraftFieldsProps } from "./draft";

/** Type, who can do it, and the time estimate, side by side. */
/** What the "Who can do it" select shows for each value: anyone, a person, or someone no longer listed. */
function whoItems(people: TaskPerson[], assigneeId: string | null): Record<string, string> {
  const items: Record<string, string> = { any: "Any" };
  for (const p of people) items[p.id] = p.name;
  if (assigneeId && !(assigneeId in items)) items[assigneeId] = "Someone else";
  return items;
}

export function DetailsFields({ draft, onChange, people }: DraftFieldsProps & { people: TaskPerson[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
      <Field id="task-type" label="Type">
        <Select items={TYPE_LABEL} value={draft.type} onValueChange={(v) => onChange({ type: v as TaskType })}>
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
          items={whoItems(people, draft.assigneeId)}
          value={draft.assigneeId ?? "any"}
          onValueChange={(v) => onChange({ assigneeId: v === "any" ? null : (v as string) })}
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
  );
}
