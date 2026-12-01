"use client";

import { useState } from "react";
import type { Exercise } from "@repo/shared/fitness";
import { Input } from "@repo/ui/components/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { BODY_PART_LABEL } from "../../constants";
import { filterExercises, variantsOf, type LastByExercise } from "../../lib";
import { SwapOption } from "./swap-option";

/**
 * Picks an exercise to do instead: the same move with other equipment first (one tap from the machine to
 * dumbbells), then other exercises for the same body part, or any exercise by search.
 */
export function SwapSheet({
  current,
  exercises,
  last,
  onPick,
  onClose,
}: {
  /** The exercise being swapped; null when the sheet is closed. */
  current: Exercise | null;
  exercises: Exercise[];
  last: LastByExercise;
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const variants = current ? variantsOf(current, exercises) : [];
  const others = current
    ? query.trim()
      ? filterExercises(exercises, null, query).filter((e) => e.id !== current.id)
      : exercises.filter(
          (e) => e.bodyPart === current.bodyPart && e.id !== current.id && !variants.includes(e),
        )
    : [];
  const part = current ? BODY_PART_LABEL[current.bodyPart].toLowerCase() : "";

  return (
    <Sheet
      open={current !== null}
      onOpenChange={(open) => {
        if (!open) {
          setQuery("");
          onClose();
        }
      }}
    >
      <SheetContent side="bottom" className="max-h-[85dvh] gap-4 overflow-y-auto px-4 pb-6">
        <SheetHeader className="px-0">
          <SheetTitle>Swap {current?.name.toLowerCase()}</SheetTitle>
          <SheetDescription>Your sets from last time come with the new one.</SheetDescription>
        </SheetHeader>
        {variants.length ? (
          <section aria-label="Same move, other equipment" className="flex flex-col gap-2">
            <h3 className="type-label text-muted-foreground">Same move, other equipment</h3>
            <div className="grid grid-cols-2 gap-2">
              {variants.map((v) => (
                <SwapOption key={v.id} exercise={v} last={last[v.id]} tile onPick={onPick} />
              ))}
            </div>
          </section>
        ) : null}
        <section aria-label="Other exercises" className="flex flex-col gap-2">
          <h3 className="type-label text-muted-foreground">
            {query.trim() ? "Every exercise" : `Other ${part} exercises`}
          </h3>
          <Input
            type="search"
            aria-label="Search exercises"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all exercises"
          />
          <ul>
            {others.map((o) => (
              <li key={o.id}>
                <SwapOption exercise={o} last={last[o.id]} onPick={onPick} />
              </li>
            ))}
          </ul>
          {others.length === 0 ? (
            <p className="py-2 text-muted-foreground">Nothing matches. Try another word.</p>
          ) : null}
        </section>
      </SheetContent>
    </Sheet>
  );
}
