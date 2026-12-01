"use client";

import { useEffect, useState } from "react";
import type { Template } from "@repo/shared/fitness";
import {
  clearWorkout,
  loadWorkout,
  startWorkout,
  storeWorkout,
  type LastByExercise,
  type WorkoutDraft,
} from "../../lib";

/**
 * The running workout: the one already on this phone, else a new one from the template. Every change is kept on
 * the phone at once, so a reload or a dead battery loses nothing. Runs in the browser only (see WorkoutLoader).
 */
export function useWorkout({
  userId,
  template,
  last,
  persist,
  initial,
}: {
  userId: string;
  template: Template | null;
  last: LastByExercise;
  /** False in stories: nothing is read from or written to the phone. */
  persist: boolean;
  initial?: WorkoutDraft;
}) {
  const [draft, setDraft] = useState<WorkoutDraft>(
    () => initial ?? (persist ? loadWorkout(userId) : null) ?? startWorkout(template, last),
  );

  useEffect(() => {
    if (persist) storeWorkout(userId, draft);
  }, [draft, persist, userId]);

  return {
    draft,
    change: (update: (d: WorkoutDraft) => WorkoutDraft) => setDraft(update),
    /** Forgets the workout on this phone, after it's saved or cancelled. */
    discard: () => {
      if (persist) clearWorkout(userId);
    },
  };
}
