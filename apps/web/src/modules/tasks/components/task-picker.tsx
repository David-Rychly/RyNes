"use client";

import { useState } from "react";
import { Play, Shuffle } from "lucide-react";
import type { Task, TaskPerson, TaskType } from "@repo/shared/tasks";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { Label } from "@repo/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";
import {
  ANY_FILTERS,
  candidates,
  pickReasons,
  pickTask,
  TASK_TYPES,
  TYPE_LABEL,
  type PickFilters,
  type PickMode,
} from "../lib";
import { PillGroup, TogglePill } from "./toggle-pill";

const TIME_OPTIONS = [
  { minutes: 0, label: "Any" },
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 60, label: "1 h" },
];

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

  function change(patch: Partial<PickFilters>) {
    setFilters((f) => ({ ...f, ...patch }));
    setPickedId(null);
    setNothingFits(false);
  }

  function pick() {
    const next = pickTask(candidates(tasks, filters), mode, pickedId, today);
    setPickedId(next?.id ?? null);
    setNothingFits(next === null);
  }

  return (
    <Card className={cn("gap-5", className)}>
      <div className="flex flex-col gap-1">
        <span className="type-label text-subtle">Can&apos;t decide?</span>
        <h2 id="picker-heading" className="type-h2">
          Pick a task for me
        </h2>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <PillGroup id="pick-mode" label="How">
          {(["smart", "random"] as const).map((m) => (
            <TogglePill
              key={m}
              pressed={mode === m}
              onClick={() => {
                setMode(m);
                setPickedId(null);
                setNothingFits(false);
              }}
            >
              {m === "smart" ? "Smart" : "Random"}
            </TogglePill>
          ))}
        </PillGroup>
        <PillGroup id="pick-who" label="Who">
          {[{ id: "anyone", name: "Anyone" }, ...people].map((p) => (
            <TogglePill key={p.id} pressed={filters.who === p.id} onClick={() => change({ who: p.id })}>
              {p.name}
            </TogglePill>
          ))}
        </PillGroup>
        <PillGroup id="pick-time" label="Time I have">
          {TIME_OPTIONS.map((o) => (
            <TogglePill
              key={o.minutes}
              pressed={filters.maxMinutes === o.minutes}
              onClick={() => change({ maxMinutes: o.minutes })}
            >
              {o.label}
            </TogglePill>
          ))}
        </PillGroup>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pick-type" className="type-small font-normal text-muted-foreground">
            Type
          </Label>
          <TypeSelect id="pick-type" value={filters.type} onChange={(type) => change({ type })} />
        </div>
      </div>

      <div aria-live="polite" className="flex min-h-40 flex-1 flex-col justify-center gap-3 rounded-md bg-secondary p-5">
        {picked ? (
          <>
            <span className="type-label text-subtle">Try this one</span>
            <h3 className="type-h2">{picked.title}</h3>
            {picked.description ? <p className="text-muted-foreground">{picked.description}</p> : null}
            <ul aria-label="Why this one" className="flex flex-wrap gap-2">
              {pickReasons(picked, mode, today, people).map((r) => (
                <li key={r} className="type-small rounded-sm bg-surface-3 px-2.5 py-1">
                  {r}
                </li>
              ))}
            </ul>
          </>
        ) : nothingFits ? (
          <p className="text-muted-foreground">Nothing fits right now. Try Anyone, another type or a bit more time.</p>
        ) : (
          <p className="text-muted-foreground">
            {mode === "smart"
              ? "Smart leans towards tasks that matter, are due soon and are easy to start. You just do it."
              : "Random is a coin toss between everything that can be done now."}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {picked ? (
          <>
            {canEdit && picked.status !== "doing" ? (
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
            <Button variant="outline" onClick={pick}>
              <Shuffle strokeWidth={1.75} />
              Pick another
            </Button>
          </>
        ) : (
          <Button onClick={pick}>
            <Shuffle strokeWidth={1.75} />
            Pick for me
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Type filter: any type or one of them. Highlighted while a type is chosen. */
export function TypeSelect({
  id,
  value,
  onChange,
  label,
}: {
  id: string;
  value: TaskType | "any";
  onChange: (value: TaskType | "any") => void;
  /** For a select with no visible label. */
  label?: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as TaskType | "any")}>
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn("min-w-36", value !== "any" && "border-primary bg-primary-soft text-primary-strong")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="any">Any type</SelectItem>
        {TASK_TYPES.map((t) => (
          <SelectItem key={t} value={t}>
            {TYPE_LABEL[t]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** While tasks load: heading, filter rows, the suggestion box and the button. */
export function TaskPickerSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading the picker" className={className}>
      <div className="flex h-full flex-col gap-5 rounded-lg border bg-card p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-56" />
        </div>
        <div className="flex flex-wrap gap-6">
          <Skeleton className="h-14 w-40" />
          <Skeleton className="h-14 w-52" />
          <Skeleton className="h-14 w-56" />
        </div>
        <Skeleton className="h-40 w-full rounded-md" />
        <Skeleton className="h-11 w-36 rounded-md" />
      </div>
    </Loading>
  );
}
