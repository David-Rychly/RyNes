"use client";

import { useState, type ReactNode } from "react";
import { Disc3, Timer } from "lucide-react";
import { formatSeconds, readNumber, type LiveExercise } from "../../lib";
import { PlatesSheet } from "./plates-sheet";
import { RestSheet } from "./rest-sheet";

type Tool = "rest" | "plates";

/** Chips under an exercise's name: its rest timer, and for a barbell, the plates to load. */
export function ExerciseTools({
  live: { exercise, restSeconds, sets },
  onRest,
}: {
  live: LiveExercise;
  onRest: (seconds: number) => void;
}) {
  const [open, setOpen] = useState<Tool | null>(null);
  const sheet = (which: Tool) => ({
    open: open === which,
    onOpenChange: (o: boolean) => setOpen(o ? which : null),
  });
  const rest = restSeconds ? formatSeconds(restSeconds) : null;
  const barbell = exercise.equipment === "barbell";
  return (
    <div className="flex flex-wrap gap-1">
      <Chip label={`Rest after each set: ${rest ?? "off"}`} onClick={() => setOpen("rest")}>
        <Timer aria-hidden className="size-3.5" strokeWidth={1.75} />
        {rest ?? "No rest timer"}
      </Chip>
      {barbell ? (
        <Chip label="Plates to load" onClick={() => setOpen("plates")}>
          <Disc3 aria-hidden className="size-3.5" strokeWidth={1.75} />
          Plates
        </Chip>
      ) : null}
      <RestSheet name={exercise.name} value={restSeconds} onPick={onRest} {...sheet("rest")} />
      {barbell ? (
        <PlatesSheet
          name={exercise.name}
          weights={sets.map((s) => readNumber(s.kg))}
          {...sheet("plates")}
        />
      ) : null}
    </div>
  );
}

function Chip({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="type-small type-num inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm bg-secondary px-2 text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      {children}
    </button>
  );
}
