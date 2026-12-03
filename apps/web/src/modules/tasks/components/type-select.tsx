import type { TaskType } from "@repo/shared/tasks";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { cn } from "@repo/ui/lib/utils";
import { TASK_TYPES, TYPE_LABEL } from "../lib";

/** Type filter: any type or one of them. Highlighted while a type is chosen. */
export function TypeSelect({
  id,
  value,
  onChange,
  label,
}: {
  id: string;
  value: TaskType | "any";
  onChange: (value: TaskType | "any") => void;
  /** For a select with no visible label. */
  label?: string;
}) {
  return (
    <Select
      items={{ any: "Any type", ...TYPE_LABEL }}
      value={value}
      onValueChange={(v) => onChange(v as TaskType | "any")}
    >
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn("min-w-36", value !== "any" && "border-primary-strong bg-primary-soft text-primary-strong")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="any">Any type</SelectItem>
        {TASK_TYPES.map((t) => (
          <SelectItem key={t} value={t}>
            {TYPE_LABEL[t]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
