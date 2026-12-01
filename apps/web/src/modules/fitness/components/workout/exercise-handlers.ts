import * as edit from "../../lib/workout-edit";
import { setRestSeconds, type WorkoutDraft } from "../../lib";
import type { LiveExerciseHandlers } from "./live-exercise";
import { unlockSound } from "./rest-sound";

type Change = (update: (d: WorkoutDraft) => WorkoutDraft) => void;

/** What each control of one exercise does to the workout; swapping and removing are up to the screen. */
export const exerciseHandlers = (
  key: string,
  change: Change,
  screen: Pick<LiveExerciseHandlers, "onSwap" | "onRemove">,
): LiveExerciseHandlers => ({
  onSet: (i, patch) => change((d) => edit.editLiveSet(d, key, i, patch)),
  onToggle: (i) => {
    unlockSound();
    change((d) => edit.toggleDone(d, key, i, Date.now()));
  },
  onRest: (seconds) => change((d) => setRestSeconds(d, key, seconds)),
  onRemoveSet: (i) => change((d) => edit.removeLiveSet(d, key, i)),
  onAddSet: () => change((d) => edit.addLiveSet(d, key)),
  ...screen,
});
