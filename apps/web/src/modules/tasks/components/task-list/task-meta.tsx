import type { ReactNode } from "react";
import { ArrowUp, CalendarDays, Clock, Gauge, Tag, TriangleAlert, UserRound } from "lucide-react";
import type { Task, TaskPerson } from "@repo/shared/tasks";
import { Badge } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";
import { assigneeName, deadlineInfo, DIFFICULTY, formatMinutes, IMPORTANCE, TYPE_LABEL } from "../../lib";

/** The line under a task's title: type, who, how long, importance, difficulty and deadline. */
export function TaskMeta({ task: t, people, today }: { task: Task; people: TaskPerson[]; today: string }) {
  const dl = deadlineInfo(t, today);

  return (
    <div className="type-small mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-muted-foreground">
      <Badge variant="secondary" className="text-foreground">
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
  );
}

function Meta({ icon: Icon, className, children }: { icon: typeof Clock; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Icon aria-hidden className="size-4" strokeWidth={1.75} />
      {children}
    </span>
  );
}
