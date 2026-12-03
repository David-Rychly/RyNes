import { Check, Flame } from "lucide-react";
import type { StreakStats } from "@repo/shared/tasks";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { formatWeekday } from "../../lib";

function streakMessage({ streak, doneToday }: StreakStats, who: string | null) {
  if (doneToday) return who ? `${who} has today covered.` : "Today counts. Nice work.";
  if (streak === 0) return who ? `One task today starts ${who}'s streak.` : "Finish one task today to start a streak.";
  return `Finish one task today to make it ${streak + 1}.`;
}

/** Days in a row with something finished, and the last 7 days as dots. */
export function StreakCard({ stats, who }: { stats: StreakStats; who: string | null }) {
  const lastIndex = stats.days.length - 1;
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>{who ? `${who}'s streak` : "Streak"}</CardTitle>
      </CardHeader>
      <div className="flex items-center gap-3">
        <Flame aria-hidden className="size-7 text-primary-strong" strokeWidth={1.75} />
        <span className="type-stat text-primary-strong">{stats.streak}</span>
        <span className="text-muted-foreground">{stats.streak === 1 ? "day in a row" : "days in a row"}</span>
      </div>
      <ol aria-label="Last 7 days" className="grid grid-cols-7 gap-2">
        {stats.days.map((d, i) => {
          const today = i === lastIndex;
          const name = today ? "Today" : formatWeekday(d.day);
          const done = d.done > 0;
          return (
            <li key={d.day} className="flex flex-col items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  "grid size-8 place-items-center rounded-full",
                  done
                    ? "bg-primary-soft text-primary-strong"
                    : cn("border border-dashed", today ? "border-primary-strong" : "border-border-strong"),
                )}
              >
                {done ? <Check className="size-4" strokeWidth={2.25} /> : null}
              </span>
              <span className={cn("type-label", today ? "text-foreground" : "text-subtle")}>{name}</span>
              <span className="sr-only">{done ? `${d.done} done` : "nothing done"}</span>
            </li>
          );
        })}
      </ol>
      <p className="type-small text-muted-foreground">{streakMessage(stats, who)}</p>
    </Card>
  );
}
