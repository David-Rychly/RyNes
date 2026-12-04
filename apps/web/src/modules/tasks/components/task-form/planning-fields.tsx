import { Controller, useFormContext } from "react-hook-form";
import type { TaskInput, TaskStatus } from "@repo/shared/tasks";
import { Input } from "@repo/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { DIFFICULTY, IMPORTANCE, STATUS_LABEL } from "../../lib";

/** Importance and difficulty, then deadline and status. */
export function PlanningFields() {
  const { register, control } = useFormContext<TaskInput>();
  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Controller
          control={control}
          name="importance"
          render={({ field }) => (
            <Segmented id="task-importance" label="Importance" options={IMPORTANCE} value={field.value} onChange={field.onChange} />
          )}
        />
        <Controller
          control={control}
          name="difficulty"
          render={({ field }) => (
            <Segmented id="task-difficulty" label="Difficulty" options={DIFFICULTY} value={field.value} onChange={field.onChange} />
          )}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="task-deadline" label="Deadline" optional>
          <Input id="task-deadline" type="date" {...register("deadline", { setValueAs: (v: string) => v || null })} />
        </Field>
        <Field id="task-status" label="Status">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select items={STATUS_LABEL} value={field.value} onValueChange={field.onChange}>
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
            )}
          />
        </Field>
      </div>
    </>
  );
}
