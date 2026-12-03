import { Check, Pause, Pencil } from "lucide-react";
import type { Task, TaskPerson } from "@repo/shared/tasks";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";
import { STATUS_LABEL } from "../../lib";
import { TaskMeta } from "./task-meta";

/** One task: a tick box, title with status, details, and an edit button. */
export function TaskRow({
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

  return (
    <li
      aria-busy={pending || undefined}
      className={cn(
        "flex items-start gap-3 border-t px-card py-row transition-colors first:border-t-0 hover:bg-secondary",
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
              : "border-[1.5px] border-border-strong group-enabled:group-hover:border-primary-strong",
          )}
        >
          {done ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
        </span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={cn("type-h3", done && "text-muted-foreground line-through")}>{t.title}</h3>
          <Badge variant={done ? "success" : t.status === "doing" ? "primary" : "secondary"}>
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
        <TaskMeta task={t} people={people} today={today} />
      </div>

      {canEdit ? (
        <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${t.title}`} className="-mt-1.5 -mr-2.5">
          <Pencil strokeWidth={1.75} />
        </Button>
      ) : null}
    </li>
  );
}
