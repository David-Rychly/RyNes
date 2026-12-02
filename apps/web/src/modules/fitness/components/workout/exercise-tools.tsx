"use client";

import { useState, type ReactNode } from "react";
import { Disc3, Keyboard, Timer } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { formatSeconds, readNumber, type LiveExercise } from "../../lib";
import { PlatesSheet } from "./plates-sheet";
import { RestSheet } from "./rest-sheet";

type Tool = "rest" | "plates";

/**
 * Chips under an exercise's name: its rest timer, for a barbell the plates to load, and whether its sets can be
 * typed (else they're picked on the wheel only).
 */
export function ExerciseTools({
  live: { exercise, restSeconds, sets },
  onRest,
  typing,
  onTyping,
}: {
  live: LiveExercise;
  onRest: (seconds: number) => void;
  typing: boolean;
  onTyping: (on: boolean) => void;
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
      <Chip label={`Type ${exercise.name} sets`} pressed={typing} onClick={() => onTyping(!typing)}>
        <Keyboard aria-hidden className="size-3.5" strokeWidth={1.75} />
        Type
      </Chip>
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
  pressed,
  onClick,
  children,
}: {
  label: string;
  /** A switch: on or off. */
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "type-small type-num inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm px-2 outline-none focus-visible:outline-2 focus-visible:outline-ring",
        pressed
          ? "bg-primary-soft text-primary-strong"
          : "bg-secondary text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
