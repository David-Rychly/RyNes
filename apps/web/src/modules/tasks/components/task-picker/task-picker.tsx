"use client";

import { useState } from "react";
import { Play, Shuffle } from "lucide-react";
import type { Task, TaskPerson } from "@repo/shared/tasks";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { ANY_FILTERS, candidates, pickTask, type PickFilters, type PickMode } from "../../lib";
import { PickerFilters } from "./picker-filters";
import { PickerSuggestion } from "./picker-suggestion";

/** "Can't decide?": picks one open task, by weight (Smart) or evenly (Random), and says why. */
export function TaskPicker({
  tasks,
  people,
  today,
  canEdit,
  onStart,
  initialPickedId = null,
  className,
}: {
  tasks: Task[];
  people: TaskPerson[];
  /** Today in Prague, for deadlines. */
  today: string;
  canEdit: boolean;
  /** Marks the suggestion as in progress. */
  onStart: (task: Task) => void;
  /** For stories: start with a suggestion showing. */
  initialPickedId?: string | null;
  className?: string;
}) {
  const [mode, setMode] = useState<PickMode>("smart");
  const [filters, setFilters] = useState<PickFilters>(ANY_FILTERS);
  const [pickedId, setPickedId] = useState<string | null>(initialPickedId);
  const [nothingFits, setNothingFits] = useState(false);

  // A suggestion that was finished or deleted meanwhile disappears.
  const picked = tasks.find((t) => t.id === pickedId && t.status !== "done") ?? null;

  function reset() {
    setPickedId(null);
    setNothingFits(false);
  }

  function pick() {
    const next = pickTask(candidates(tasks, filters), mode, pickedId, today);
    setPickedId(next?.id ?? null);
    setNothingFits(next === null);
  }

  return (
    <Card variant="side" className={cn("gap-5", className)}>
      <div className="flex flex-col gap-1">
        <span className="type-label text-muted-foreground">Can&apos;t decide?</span>
        <h2 id="picker-heading" className="type-h2">
          Pick a task for me
        </h2>
      </div>

      <PickerFilters
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          reset();
        }}
        filters={filters}
        onChange={(patch) => {
          setFilters((f) => ({ ...f, ...patch }));
          reset();
        }}
        people={people}
      />

      <PickerSuggestion picked={picked} nothingFits={nothingFits} mode={mode} today={today} people={people} />

      <div className="flex flex-wrap gap-3">
        {picked && canEdit && picked.status !== "doing" ? (
          <Button
            onClick={() => {
              onStart(picked);
              setPickedId(null);
            }}
          >
            <Play strokeWidth={1.75} />
            Start it
          </Button>
        ) : null}
        <Button variant={picked ? "outline" : "default"} onClick={pick}>
          <Shuffle strokeWidth={1.75} />
          {picked ? "Pick another" : "Pick for me"}
        </Button>
      </div>
    </Card>
  );
}
