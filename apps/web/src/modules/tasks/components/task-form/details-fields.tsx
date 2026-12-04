import { Controller, useFormContext } from "react-hook-form";
import type { TaskInput, TaskPerson } from "@repo/shared/tasks";
import { Input } from "@repo/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Field } from "@/components/form/field";
import { TASK_TYPES, TYPE_LABEL } from "../../lib";

/** What the "Who can do it" select shows for each value: anyone, a person, or someone no longer listed. */
function whoItems(people: TaskPerson[], assigneeId: string | null): Record<string, string> {
  const items: Record<string, string> = { any: "Any" };
  for (const p of people) items[p.id] = p.name;
  if (assigneeId && !(assigneeId in items)) items[assigneeId] = "Someone else";
  return items;
}

/** Type, who can do it, and the time estimate, side by side. */
export function DetailsFields({ people }: { people: TaskPerson[] }) {
  const { register, control, formState } = useFormContext<TaskInput>();
  const minutesError = formState.errors.minutes?.message;
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
      <Field id="task-type" label="Type">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <Select items={TYPE_LABEL} value={field.value} onValueChange={field.onChange}>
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
          )}
        />
      </Field>
      <Field id="task-who" label="Who can do it">
        <Controller
          control={control}
          name="assigneeId"
          render={({ field }) => {
            const items = whoItems(people, field.value);
            return (
              <Select
                items={items}
                value={field.value ?? "any"}
                onValueChange={(v) => field.onChange(v === "any" ? null : v)}
              >
                <SelectTrigger id="task-who" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(items).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }}
        />
      </Field>
      <Field id="task-minutes" label="Time estimate" error={minutesError}>
        <div className="flex items-center gap-2">
          <Input
            id="task-minutes"
            type="number"
            inputMode="numeric"
            min={5}
            step={5}
            aria-invalid={!!minutesError || undefined}
            aria-describedby={minutesError ? "task-minutes-unit task-minutes-error" : "task-minutes-unit"}
            className="type-num text-[15px]"
            {...register("minutes", { valueAsNumber: true })}
          />
          <span id="task-minutes-unit" className="text-muted-foreground">
            min
          </span>
        </div>
      </Field>
    </div>
  );
}
