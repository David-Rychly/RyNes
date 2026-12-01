import type { WorkoutDraft } from "./workout-draft";

// The running workout is kept on the phone (gym signal is poor), one per person, and sent once when finished.

export const workoutKey = (userId: string) => `fitness-workout:${userId}`;

/** The person's running workout on this device, or null. Storage can be blocked, so it never throws. */
export function loadWorkout(userId: string): WorkoutDraft | null {
  try {
    const raw = localStorage.getItem(workoutKey(userId));
    const draft = raw ? (JSON.parse(raw) as WorkoutDraft) : null;
    return draft?.version === 1 ? draft : null;
  } catch {
    return null;
  }
}

export function storeWorkout(userId: string, draft: WorkoutDraft) {
  try {
    localStorage.setItem(workoutKey(userId), JSON.stringify(draft));
  } catch {
    // Full or blocked: the workout still runs, it just won't survive a reload.
  }
}

export function clearWorkout(userId: string) {
  try {
    localStorage.removeItem(workoutKey(userId));
  } catch {
    // Nothing to clear.
  }
}
