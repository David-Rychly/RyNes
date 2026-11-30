import type { Exercise } from "@repo/shared/fitness";
import type { ActionResult } from "../lib";

const exercise = (id: string, name: string, extra: Partial<Exercise> = {}): Exercise => ({
  id,
  name,
  description: "",
  bodyPart: "shoulders",
  alsoWorks: [],
  equipment: "machine",
  tracking: "weight",
  movement: name,
  videoUrl: null,
  imageUrl: null,
  ...extra,
});

export const machinePress = exercise("machine-press", "Machine shoulder press", {
  alsoWorks: ["triceps"],
  movement: "Shoulder press",
  description:
    "Set the seat so the handles start at shoulder height. Press up, then lower under control.",
});

export const exercises: Exercise[] = [
  exercise("bench", "Bench press", {
    bodyPart: "chest",
    alsoWorks: ["triceps", "shoulders"],
    equipment: "barbell",
    movement: "Bench press",
  }),
  exercise("chest-press", "Chest press", {
    bodyPart: "chest",
    alsoWorks: ["triceps", "shoulders"],
    movement: "Bench press",
  }),
  exercise("trx-row", "TRX row", {
    bodyPart: "back",
    alsoWorks: ["biceps", "core"],
    equipment: "trx",
    tracking: "bodyweight",
    movement: "Row",
  }),
  exercise("seated-row", "Seated row", { bodyPart: "back", movement: "Row" }),
  machinePress,
  exercise("db-press", "Dumbbell shoulder press", {
    alsoWorks: ["triceps"],
    equipment: "dumbbell",
    movement: "Shoulder press",
    videoUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
  }),
  exercise("ohp", "Overhead press", {
    alsoWorks: ["triceps", "core"],
    equipment: "barbell",
    movement: "Shoulder press",
  }),
  exercise("lateral", "Lateral raise", { equipment: "dumbbell", movement: "Lateral raise" }),
  exercise("pull-up", "Pull-up", {
    bodyPart: "back",
    alsoWorks: ["biceps"],
    equipment: "bodyweight",
    tracking: "bodyweight",
    movement: "Pull-up",
  }),
  exercise("plank", "Plank", {
    bodyPart: "core",
    equipment: "bodyweight",
    tracking: "time",
    movement: "Plank",
  }),
];

const later = (result: ActionResult) => () =>
  new Promise<ActionResult>((resolve) => setTimeout(() => resolve(result), 600));

export const succeed = later({ status: "done" });
export const fail = later({
  status: "failed",
  error: "Couldn't reach the server. Try again in a moment.",
});
