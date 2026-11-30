"use client";

import { useState } from "react";
import type { Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { filterExercises, groupByBodyPart } from "../../lib";
import { AreaFilter } from "../exercise-list";
import { PickerGroups } from "./picker-groups";

/** A dialog to pick one or more exercises from the list, found by area and search. */
export function ExercisePicker({
  open,
  onOpenChange,
  exercises,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercises: Exercise[];
  /** The picked exercises, in the order they were picked. */
  onPick: (picked: Exercise[]) => void;
}) {
  const [area, setArea] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const groups = groupByBodyPart(filterExercises(exercises, area, query));

  const close = (next: boolean) => {
    if (!next) setPicked([]);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add exercises</DialogTitle>
          <DialogDescription>Pick as many as you like. They go at the end.</DialogDescription>
        </DialogHeader>
        <Input
          type="search"
          aria-label="Search exercises"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or equipment"
        />
        <AreaFilter value={area} onChange={setArea} />
        <PickerGroups
          groups={groups}
          picked={picked}
          onToggle={(id) =>
            setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
          }
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={picked.length === 0}
            onClick={() => {
              onPick(picked.map((id) => exercises.find((e) => e.id === id)!));
              close(false);
            }}
          >
            {picked.length > 1 ? `Add ${picked.length} exercises` : "Add exercise"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
