"use client";

import { useState } from "react";
import { Check, Flame } from "lucide-react";
import type { StreakStats, TaskPerson, TaskStats } from "@repo/shared/tasks";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Progress } from "@repo/ui/components/progress";
import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { formatMinutes, formatWeekday } from "../lib";
import { TogglePill } from "./toggle-pill";

const HOUSEHOLD = "household";

/** The streak and the last 7 days, for the household or one person, switched with pills above. */
export function TaskProgress({ stats, people }: { stats: TaskStats; people: TaskPerson[] }) {
  const [view, setView] = useState(HOUSEHOLD);
  const views = [{ id: HOUSEHOLD, name: "Household" }, ...people.filter((p) => stats.byPerson[p.id])];
  const current = (view === HOUSEHOLD ? stats.household : stats.byPerson[view]) ?? stats.household;
  const who = view === HOUSEHOLD ? null : (people.find((p) => p.id === view)?.name ?? null);

  return (
    <div className="flex flex-col gap-4">
      {views.length > 1 ? (
        <div role="group" aria-label="Whose numbers" className="flex flex-wrap gap-2">
          {views.map((v) => (
            <TogglePill key={v.id} pressed={view === v.id} onClick={() => setView(v.id)}>
              {v.name}
            </TogglePill>
          ))}
        </div>
      ) : null}
      <StreakCard stats={current} who={who} />
      <WeekCard stats={current} who={who} />
    </div>
  );
}

function streakMessage({ streak, doneToday }: StreakStats, who: string | null) {
  if (doneToday) return who ? `${who} has today covered.` : "Today counts. Nice work.";
  if (streak === 0) return who ? `One task today starts ${who}'s streak.` : "Finish one task today to start a streak.";
  return `Finish one task today to make it ${streak + 1}.`;
}

/** Days in a row with something finished, and the last 7 days as dots. */
export function StreakCard({ stats, who }: { stats: StreakStats; who: string | null }) {
  const lastIndex = stats.days.length - 1;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{who ? `${who}'s streak` : "Streak"}</CardTitle>
      </CardHeader>
      <div className="flex items-center gap-3">
        <Flame aria-hidden className="size-7 text-primary" strokeWidth={1.75} />
        <span className="type-stat text-primary">{stats.streak}</span>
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
                    : cn("border border-dashed", today ? "border-primary" : "border-border-strong"),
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

/** Tasks finished in the last 7 days against the weekly goal. */
export function WeekCard({ stats, who }: { stats: StreakStats; who: string | null }) {
  const pct = Math.min(100, Math.round((stats.weekDone / stats.weekGoal) * 100));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Last 7 days</CardTitle>
      </CardHeader>
      <div className="flex items-baseline gap-2">
        <span className="type-stat">{stats.weekDone}</span>
        <span className="text-muted-foreground">
          of <span className="type-num">{stats.weekGoal}</span> tasks done
        </span>
      </div>
      <Progress value={pct} aria-label="Weekly goal" />
      <p className="type-small text-muted-foreground">
        {stats.weekDone === 0 ? (
          "Nothing ticked off in the last 7 days."
        ) : (
          <>
            <span className="type-num">{formatMinutes(stats.weekMinutes)}</span> of chores off{" "}
            {who ? `${who}'s` : "your"} plate.
          </>
        )}
      </p>
    </Card>
  );
}

/** While the numbers load: the switch, then both cards. */
export function TaskProgressSkeleton() {
  return (
    <Loading label="Loading the streak" className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-9 w-40" />
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="mx-auto size-8 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-3 w-52" />
      </div>
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-1.5 w-full rounded-full" />
        <Skeleton className="h-3 w-44" />
      </div>
    </Loading>
  );
}
