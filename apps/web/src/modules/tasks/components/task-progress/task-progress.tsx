"use client";

import { useState } from "react";
import type { TaskPerson, TaskStats } from "@repo/shared/tasks";
import { Pills, TogglePill } from "../toggle-pill";
import { StreakCard } from "./streak-card";
import { WeekCard } from "./week-card";

const HOUSEHOLD = "household";

/** The streak and the last 7 days, for the household or one person, switched with pills above. */
export function TaskProgress({ stats, people }: { stats: TaskStats; people: TaskPerson[] }) {
  const [view, setView] = useState(HOUSEHOLD);
  const views = [
    { id: HOUSEHOLD, name: "Household" },
    ...people.filter((p) => stats.byPerson[p.id]),
  ];
  const current = (view === HOUSEHOLD ? stats.household : stats.byPerson[view]) ?? stats.household;
  const who = view === HOUSEHOLD ? null : (people.find((p) => p.id === view)?.name ?? null);

  return (
    <div className="flex flex-col gap-4">
      {views.length > 1 ? (
        <Pills aria-label="Whose numbers" value={view} onChange={setView}>
          {views.map((v) => (
            <TogglePill key={v.id} value={v.id}>
              {v.name}
            </TogglePill>
          ))}
        </Pills>
      ) : null}
      <StreakCard stats={current} who={who} />
      <WeekCard stats={current} who={who} />
    </div>
  );
}
