import { Flame, ListChecks } from "lucide-react";
import type { StreakStats, Task } from "@repo/shared/tasks";
import { EmptyState } from "@repo/ui/components/empty-state";
import { cn } from "@repo/ui/lib/utils";
import { deadlineInfo, dueThisWeek, sortTasks } from "../lib";
import { tasksModule } from "../module";
import { StatCard, StatValue } from "@/components/dashboard/stat-card";

/** The household streak and the next few open tasks. */
export function TasksCard({ tasks, stats, today }: { tasks: Task[]; stats: StreakStats; today: string }) {
  const card = { label: tasksModule.name, href: tasksModule.href, linkLabel: `Open ${tasksModule.name}` };
  const open = tasks.filter((t) => t.status !== "done");

  if (tasks.length === 0) {
    return (
      <StatCard {...card}>
        <EmptyState
          icon={<ListChecks />}
          title="No tasks yet"
          description="Add what needs doing around the house, and let the app pick one when you can't decide."
        />
      </StatCard>
    );
  }

  const next = sortTasks(open, today).filter((t) => t.canDoNow).slice(0, 3);
  return (
    <StatCard {...card}>
      <StatValue
        value={
          <span className="inline-flex items-center gap-2 text-primary-strong">
            <Flame aria-hidden className="size-6" strokeWidth={1.75} />
            {stats.streak}
          </span>
        }
        meta={`${stats.streak === 1 ? "day" : "days"} in a row, ${open.length} open, ${dueThisWeek(tasks, today)} due this week`}
      />
      {next.length === 0 ? (
        <EmptyState tone="done" title="All done" description="Nothing left to do. Enjoy the evening." />
      ) : (
        <ul className="flex flex-col">
          {next.map((t) => {
            const dl = deadlineInfo(t, today);
            return (
              <li key={t.id} className="type-small flex justify-between gap-3 border-t py-row first:border-t-0">
                <span className="truncate">{t.title}</span>
                {dl ? (
                  <span
                    className={cn(
                      "shrink-0",
                      dl.tone === "destructive" && "text-destructive",
                      dl.tone === "warning" && "text-warning",
                      dl.tone === "muted" && "text-muted-foreground",
                    )}
                  >
                    {dl.label}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      <p className="type-small mt-auto text-muted-foreground">
        {stats.doneToday ? "Today counts. Nice work." : "Finish one task today to keep the streak going."}
      </p>
    </StatCard>
  );
}
