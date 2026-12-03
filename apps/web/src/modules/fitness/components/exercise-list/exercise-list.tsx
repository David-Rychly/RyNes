"use client";

import { useState } from "react";
import { Dumbbell, Plus, Search } from "lucide-react";
import type { BodyPart, Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Input } from "@repo/ui/components/input";
import { AREAS, BODY_PART_LABEL } from "../../constants";
import { filterExercises, groupByBodyPart } from "../../lib";
import { AreaFilter } from "./area-filter";
import { ExerciseRow } from "./exercise-row";

/** Search and body-part chips over the exercises, grouped by body part. Without `onAdd` it can only be read. */
export function ExerciseList({
  exercises,
  onAdd,
  initialArea = null,
}: {
  exercises: Exercise[];
  /** Adds an exercise, starting on the body part being looked at. */
  onAdd?: (bodyPart?: BodyPart) => void;
  initialArea?: string | null;
}) {
  const [area, setArea] = useState(initialArea);
  const [query, setQuery] = useState("");
  const groups = groupByBodyPart(filterExercises(exercises, area, query));
  const firstPart = AREAS.find((a) => a.id === area)?.parts[0];

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-60">
          <span className="sr-only">Search exercises</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-subtle"
            strokeWidth={1.75}
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or equipment"
            className="pl-7"
          />
        </label>
        {onAdd ? (
          <Button onClick={() => onAdd(firstPart)}>
            <Plus strokeWidth={1.75} />
            Add exercise
          </Button>
        ) : null}
      </div>
      <AreaFilter value={area} onChange={setArea} />
      {groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Dumbbell />}
            title={exercises.length === 0 ? "No exercises yet" : "Nothing matches"}
            description={
              exercises.length === 0
                ? "Add the exercises you do, and they show up here by body part."
                : "Try another word, or pick All."
            }
          />
        </Card>
      ) : (
        groups.map((group) => (
          <Card key={group.bodyPart} variant="side" className="gap-2 py-card">
            <h2 className="type-h3">
              {BODY_PART_LABEL[group.bodyPart]}
              <span className="ml-2 type-num text-muted-foreground">{group.exercises.length}</span>
            </h2>
            <ul>
              {group.exercises.map((exercise) => (
                <ExerciseRow key={exercise.id} exercise={exercise} />
              ))}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
