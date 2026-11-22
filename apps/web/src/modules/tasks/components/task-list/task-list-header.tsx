import { Plus } from "lucide-react";
import type { TaskType } from "@repo/shared/tasks";
import { Button } from "@repo/ui/components/button";
import type { ListFilter } from "../../lib";
import { TypeSelect } from "../type-select";
import { TogglePill } from "../toggle-pill";
import { FILTERS } from "./constants";

/** Title with open and due counts, then the type filter, Open/Done/All and Add task. */
export function TaskListHeader({
  open,
  dueSoon,
  type,
  onTypeChange,
  filter,
  counts,
  onFilterChange,
  onAdd,
}: {
  open: number;
  dueSoon: number;
  type: TaskType | "any";
  onTypeChange: (type: TaskType | "any") => void;
  filter: ListFilter;
  counts: Record<ListFilter, number>;
  onFilterChange: (filter: ListFilter) => void;
  /** Left out when the viewer can't add tasks. */
  onAdd?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="tasks-heading" className="type-h2">
          Tasks
        </h2>
        <p className="type-small text-muted-foreground">
          <span className="type-num">{open}</span> open, <span className="type-num">{dueSoon}</span> due this week
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TypeSelect id="list-type" label="Filter by type" value={type} onChange={onTypeChange} />
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <TogglePill key={f.id} pressed={filter === f.id} onClick={() => onFilterChange(f.id)}>
              {f.label} <span className="type-num">{counts[f.id]}</span>
            </TogglePill>
          ))}
        </div>
        {onAdd ? (
          <Button size="sm" onClick={onAdd}>
            <Plus strokeWidth={1.75} />
            Add task
          </Button>
        ) : null}
      </div>
    </div>
  );
}
