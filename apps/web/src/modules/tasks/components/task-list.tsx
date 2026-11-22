"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  Clock,
  Gauge,
  ListChecks,
  Pause,
  Pencil,
  Plus,
  Tag,
  TriangleAlert,
  ArrowUp,
  UserRound,
} from "lucide-react";
import type { Task, TaskPerson, TaskType } from "@repo/shared/tasks";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";
import {
  assigneeName,
  deadlineInfo,
  DIFFICULTY,
  dueThisWeek,
  formatMinutes,
  IMPORTANCE,
  matchesFilter,
  sortTasks,
  STATUS_LABEL,
  TYPE_LABEL,
  type ListFilter,
} from "../lib";
import { TypeSelect } from "./task-picker";
import { TogglePill } from "./toggle-pill";

const FILTERS: { id: ListFilter; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "done", label: "Done" },
  { id: "all", label: "All" },
];

const EMPTY: Record<ListFilter, { title: string; description: string; done?: boolean }> = {
  open: { title: "All done", description: "Nothing left to do. Enjoy the evening.", done: true },
  done: {
    title: "Nothing finished yet",
    description: "Tick off a task and it lands here. The first one today keeps the streak going.",
  },
  all: { title: "No tasks yet", description: "Add the first thing that needs doing around the house." },
};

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
  const open = tasks.filter((t) => t.status !== "done").length;
  const dueSoon = dueThisWeek(tasks, today);

  let empty = EMPTY[filter];
  if (tasks.length === 0) empty = EMPTY.all;
  else if (type !== "any" && visible.length === 0) {
    empty = {
      title: `No ${TYPE_LABEL[type].toLowerCase()} tasks here`,
      description: "Pick another type or add one with Add task.",
    };
  }

  return (
    <section aria-labelledby="tasks-heading" className={cn("flex flex-col gap-4", className)}>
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
          <TypeSelect id="list-type" label="Filter by type" value={type} onChange={setType} />
          <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <TogglePill key={f.id} pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} <span className="type-num">{counts[f.id]}</span>
              </TogglePill>
            ))}
          </div>
          {canEdit ? (
            <Button size="sm" onClick={onAdd}>
              <Plus strokeWidth={1.75} />
              Add task
            </Button>
          ) : null}
        </div>
      </div>

      <Card className="gap-0 p-0">
        {visible.length === 0 ? (
          <EmptyState
            className="p-6"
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

function TaskRow({
  task: t,
  people,
  today,
  canEdit,
  pending,
  onToggle,
  onEdit,
}: {
  task: Task;
  people: TaskPerson[];
  today: string;
  canEdit: boolean;
  pending: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  const done = t.status === "done";
  const notNow = !t.canDoNow && !done;
  const dl = deadlineInfo(t, today);

  return (
    <li
      aria-busy={pending || undefined}
      className={cn(
        "flex items-start gap-3 border-t px-5 py-4 transition-colors first:border-t-0 hover:bg-secondary",
        notNow && "opacity-70",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={!canEdit || pending}
        aria-pressed={done}
        aria-label={done ? `Mark ${t.title} as not done` : `Mark ${t.title} as done`}
        className="group -mt-1.5 -ml-2.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
      >
        <span
          className={cn(
            "grid size-6 place-items-center rounded-sm",
            done
              ? "bg-success text-background"
              : "border-[1.5px] border-border-strong group-enabled:group-hover:border-primary",
          )}
        >
          {done ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
        </span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={cn("type-h3", done && "text-muted-foreground line-through")}>{t.title}</h3>
          <Badge variant={done ? "success" : t.status === "doing" ? "primary" : "default"}>
            {done ? <Check aria-hidden strokeWidth={2} /> : null}
            {STATUS_LABEL[t.status]}
          </Badge>
          {notNow ? (
            <Badge variant="outline" className="text-muted-foreground">
              <Pause aria-hidden strokeWidth={2} />
              Not now
            </Badge>
          ) : null}
        </div>
        {t.description ? <p className="type-small line-clamp-2 text-muted-foreground">{t.description}</p> : null}
        <div className="type-small mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-muted-foreground">
          <Badge className="text-foreground">
            <Tag aria-hidden strokeWidth={1.75} />
            {TYPE_LABEL[t.type]}
          </Badge>
          <Meta icon={UserRound}>{assigneeName(t.assigneeId, people)}</Meta>
          <Meta icon={Clock}>
            <span className="type-num">{formatMinutes(t.minutes)}</span>
          </Meta>
          <Meta icon={ArrowUp}>{IMPORTANCE[t.importance].label} importance</Meta>
          <Meta icon={Gauge}>{DIFFICULTY[t.difficulty].label}</Meta>
          {dl ? (
            <Meta
              icon={dl.urgent ? TriangleAlert : CalendarDays}
              className={cn(
                dl.tone === "destructive" && "text-destructive",
                dl.tone === "warning" && "text-warning",
                dl.urgent && "font-semibold",
              )}
            >
              {dl.label}
            </Meta>
          ) : null}
        </div>
      </div>

      {canEdit ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={onEdit}
          aria-label={`Edit ${t.title}`}
          className="-mt-1.5 -mr-2.5"
        >
          <Pencil strokeWidth={1.75} />
        </Button>
      ) : null}
    </li>
  );
}

function Meta({
  icon: Icon,
  className,
  children,
}: {
  icon: typeof Clock;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Icon aria-hidden className="size-4" strokeWidth={1.75} />
      {children}
    </span>
  );
}

/** While tasks load: header, then rows. */
export function TaskListSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading tasks" className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
        <Skeleton className="h-9 w-72 rounded-md" />
      </div>
      <div className="rounded-lg border bg-card px-5 py-1">
        <SkeletonRows rows={5} />
      </div>
    </Loading>
  );
}
