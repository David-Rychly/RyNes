"use client";

import { useState } from "react";
import type { TaskPerson, TaskStats } from "@repo/shared/tasks";
import { TogglePill } from "../toggle-pill";
import { StreakCard } from "./streak-card";
import { WeekCard } from "./week-card";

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
