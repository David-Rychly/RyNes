import type { Exercise, SetTarget, Template, TemplateSummary } from "@repo/shared/fitness";
import type { ActionResult, CreatedResult } from "../lib";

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
  guide: null,
  ...extra,
});

export const machinePress = exercise("machine-press", "Machine shoulder press", {
  guide: "machine-shoulder-press",
  alsoWorks: ["triceps"],
  movement: "Shoulder press",
  description:
    "Set the seat so the handles start at shoulder height. Press up, then lower under control.",
});

export const exercises: Exercise[] = [
  exercise("bench", "Bench press", {
    guide: "bench-press",
    bodyPart: "chest",
    alsoWorks: ["triceps", "shoulders"],
    equipment: "barbell",
    movement: "Bench press",
  }),
  exercise("chest-press", "Chest press", {
    guide: "machine-chest-press",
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
    guide: "seated-dumbbell-press",
    alsoWorks: ["triceps"],
    equipment: "dumbbell",
    movement: "Shoulder press",
    videoUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
  }),
  exercise("ohp", "Overhead press", {
    guide: "overhead-press",
    alsoWorks: ["triceps", "core"],
    equipment: "barbell",
    movement: "Shoulder press",
  }),
  exercise("lateral", "Lateral raise", {
    guide: "lateral-raise",
    equipment: "dumbbell",
    movement: "Lateral raise",
  }),
  exercise("pull-up", "Pull-up", {
    guide: "pull-up",
    bodyPart: "back",
    alsoWorks: ["biceps"],
    equipment: "bodyweight",
    tracking: "bodyweight",
    movement: "Pull-up",
  }),
  exercise("plank", "Plank", {
    guide: "plank",
    bodyPart: "core",
    equipment: "bodyweight",
    tracking: "time",
    movement: "Plank",
  }),
];

const later =
  <T>(result: T) =>
  () =>
    new Promise<T>((resolve) => setTimeout(() => resolve(result), 600));

export const succeed = later<ActionResult>({ status: "done" });
export const created = later<CreatedResult>({ status: "done", id: "full-a" });
export const fail = later<ActionResult & CreatedResult>({
  status: "failed",
  error: "Couldn't reach the server. Try again in a moment.",
});

const byId = (id: string) => exercises.find((e) => e.id === id)!;
const sets = (
  count: number,
  kg: number | null,
  reps: number | null,
  seconds: number | null = null,
) => Array.from({ length: count }, (): SetTarget => ({ warmup: false, kg, reps, seconds }));
const plan = (id: string, restSeconds: number, planned: SetTarget[], superset = false) => ({
  exerciseId: id,
  exercise: byId(id),
  restSeconds,
  supersetWithPrevious: superset,
  sets: planned,
});

/** A full-body day: chest, then back and shoulders as a superset, and a plank; one with a warm-up. */
export const fullBody: Template = {
  id: "full-a",
  name: "Full body A",
  note: "Warm up the shoulders first",
  ownerId: "david",
  ownerName: "David",
  exercises: [
    plan("chest-press", 120, [
      { warmup: true, kg: 20, reps: 12, seconds: null },
      ...sets(3, 45, 8),
    ]),
    plan("seated-row", 90, sets(3, 50, 10)),
    plan(
      "machine-press",
      90,
      [...sets(2, 30, 10), { warmup: false, kg: 30, reps: 8, seconds: null }],
      true,
    ),
    plan("plank", 60, sets(3, null, null, 45)),
  ],
};

export const templates: TemplateSummary[] = [
  {
    id: "full-a",
    name: "Full body A",
    ownerId: "david",
    ownerName: "David",
    exercises: ["Chest press", "Seated row", "Machine shoulder press", "Plank"],
    setCount: 12,
  },
  {
    id: "full-b",
    name: "Full body B",
    ownerId: "david",
    ownerName: "David",
    exercises: ["Leg press", "Pull-up", "Dumbbell shoulder press", "Lateral raise", "TRX row"],
    setCount: 15,
  },
  {
    id: "jana-legs",
    name: "Legs and core",
    ownerId: "jana",
    ownerName: "Jana",
    exercises: ["Goblet squat", "Romanian deadlift", "Plank"],
    setCount: 9,
  },
];

const done = (
  kg: number | null,
  reps: number | null,
  seconds: number | null = null,
): SetTarget => ({
  warmup: false,
  kg,
  reps,
  seconds,
});

/** Last time's sets: the chest press went up to 47,5 kg, the dumbbell press was done before, the row wasn't. */
export const lastSets: Record<string, SetTarget[]> = {
  "chest-press": [
    { warmup: true, kg: 20, reps: 12, seconds: null },
    done(45, 8),
    done(47.5, 8),
    done(47.5, 7),
  ],
  "machine-press": [done(32.5, 10), done(32.5, 9), done(32.5, 8)],
  "db-press": [done(14, 10), done(14, 9), done(12, 10)],
  plank: [done(null, null, 50), done(null, null, 45)],
};
