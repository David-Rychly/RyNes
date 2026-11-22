"use client";

import { useState } from "react";
import { ListChecks, Plus } from "lucide-react";
import type { Task, TaskPerson, TaskType } from "@repo/shared/tasks";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { cn } from "@repo/ui/lib/utils";
import { dueThisWeek, matchesFilter, sortTasks, type ListFilter } from "../../lib";
import { emptyCopy } from "./empty-copy";
import { TaskListHeader } from "./task-list-header";
import { TaskRow } from "./task-row";

/** Every task, filtered by Open, Done or All and by type, with ticking off and editing. */
export function TaskList({
  tasks,
  people,
  today,
  canEdit,
  pendingIds = [],
  onToggle,
  onEdit,
  onAdd,
  initialFilter = "open",
  className,
}: {
  tasks: Task[];
  people: TaskPerson[];
  today: string;
  canEdit: boolean;
  /** Tasks with a change on its way to the server. */
  pendingIds?: string[];
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onAdd: () => void;
  initialFilter?: ListFilter;
  className?: string;
}) {
  const [filter, setFilter] = useState<ListFilter>(initialFilter);
  const [type, setType] = useState<TaskType | "any">("any");

  const typed = tasks.filter((t) => type === "any" || t.type === type);
  const counts: Record<ListFilter, number> = {
    open: typed.filter((t) => t.status !== "done").length,
    done: typed.filter((t) => t.status === "done").length,
    all: typed.length,
  };
  const visible = sortTasks(
    typed.filter((t) => matchesFilter(t, filter)),
    today,
  );

  const empty = emptyCopy(tasks.length > 0, type, filter);

  return (
    <section aria-labelledby="tasks-heading" className={cn("flex flex-col gap-4", className)}>
      <TaskListHeader
        open={tasks.filter((t) => t.status !== "done").length}
        dueSoon={dueThisWeek(tasks, today)}
        type={type}
        onTypeChange={setType}
        filter={filter}
        counts={counts}
        onFilterChange={setFilter}
        onAdd={canEdit ? onAdd : undefined}
      />

      <Card className="gap-0 overflow-hidden p-0">
        {visible.length === 0 ? (
          <EmptyState
            className="p-card"
            tone={empty.done ? "done" : "start"}
            icon={<ListChecks />}
            title={empty.title}
            description={empty.description}
            action={
              canEdit && filter !== "done" ? (
                <Button size="sm" onClick={onAdd}>
                  <Plus strokeWidth={1.75} />
                  Add task
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul>
            {visible.map((t) => (
              <TaskRow
                key={t.id}
                task={t}
                people={people}
                today={today}
                canEdit={canEdit}
                pending={pendingIds.includes(t.id)}
                onToggle={() => onToggle(t)}
                onEdit={() => onEdit(t)}
              />
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
