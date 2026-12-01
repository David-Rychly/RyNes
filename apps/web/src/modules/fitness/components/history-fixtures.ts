import type {
  ExerciseSession,
  SetTarget,
  WorkoutDetail,
  WorkoutOverview,
  WorkoutSummary,
} from "@repo/shared/fitness";
import { exercises } from "./fixtures";

const byId = (id: string) => exercises.find((e) => e.id === id)!;
const set = (kg: number | null, reps: number | null, seconds: number | null = null): SetTarget => ({
  warmup: false,
  kg,
  reps,
  seconds,
});
const warmup = (kg: number, reps: number): SetTarget => ({ ...set(kg, reps), warmup: true });

const summary = (
  id: string,
  name: string,
  finishedAt: string,
  minutes: number,
  extra: Partial<WorkoutSummary> = {},
): WorkoutSummary => ({
  id,
  name,
  startedAt: new Date(Date.parse(finishedAt) - minutes * 60000).toISOString(),
  finishedAt,
  exercises: ["Chest press", "Seated row", "Machine shoulder press", "Plank"],
  setCount: 13,
  volumeKg: 3480,
  records: 0,
  ...extra,
});

/** David's last weeks of full-body days, newest first. */
export const workoutSummaries: WorkoutSummary[] = [
  summary("w6", "Full body A", "2026-11-30T18:02:00Z", 58, { records: 2, volumeKg: 3720 }),
  summary("w5", "Full body B", "2026-11-26T17:55:00Z", 52, {
    exercises: ["Leg press", "Pull-up", "Dumbbell shoulder press", "Lateral raise", "TRX row"],
    setCount: 15,
    volumeKg: 5210,
  }),
  summary("w4", "Full body A", "2026-11-23T18:10:00Z", 64, { records: 1 }),
  summary("w3", "Full body B", "2026-11-19T17:40:00Z", 49, { setCount: 14, volumeKg: 4980 }),
  summary("w2", "Full body A", "2026-10-29T18:00:00Z", 61, { records: 3, volumeKg: 3310 }),
  summary("w1", "Empty workout", "2026-10-26T07:30:00Z", 25, {
    exercises: ["Plank", "Pull-up"],
    setCount: 5,
    volumeKg: 0,
  }),
];

export const overview: WorkoutOverview = {
  week: { workouts: 1, minutes: 58, volumeKg: 3720 },
  recent: workoutSummaries.slice(0, 3),
};

/** Monday's full-body day: two records on the chest press, a note for next time. */
export const workoutDetail: WorkoutDetail = {
  id: "w6",
  name: "Full body A",
  note: "Shoulder felt fine. Go up to 50 kg on the chest press next time.",
  startedAt: "2026-11-30T17:04:00Z",
  finishedAt: "2026-11-30T18:02:00Z",
  exercises: [
    {
      exercise: byId("chest-press"),
      supersetWithPrevious: false,
      sets: [warmup(20, 12), set(47.5, 8), set(47.5, 8), set(47.5, 7)],
      records: ["estMax", "topKg"],
    },
    {
      exercise: byId("seated-row"),
      supersetWithPrevious: false,
      sets: [set(50, 10), set(50, 10), set(50, 9)],
      records: [],
    },
    {
      exercise: byId("db-press"),
      supersetWithPrevious: true,
      sets: [set(14, 10), set(14, 9), set(14, 8)],
      records: [],
    },
    {
      exercise: byId("plank"),
      supersetWithPrevious: false,
      sets: [set(null, null, 50), set(null, null, 45)],
      records: [],
    },
  ],
};

const session = (finishedAt: string, sets: SetTarget[], workoutName = "Full body A") => ({
  workoutId: `w-${finishedAt.slice(0, 10)}`,
  workoutName,
  finishedAt,
  sets,
});

/** The overhead press since September, oldest first: slowly heavier. */
export const pressHistory: ExerciseSession[] = [
  ["2026-09-07", 40, 8],
  ["2026-09-14", 40, 10],
  ["2026-09-28", 42.5, 8],
  ["2026-10-05", 42.5, 9],
  ["2026-10-19", 45, 6],
  ["2026-10-26", 45, 8],
  ["2026-11-09", 47.5, 6],
  ["2026-11-16", 47.5, 7],
  ["2026-11-23", 50, 5],
  ["2026-11-30", 50, 6],
].map(([day, kg, reps]) =>
  session(`${day}T18:00:00Z`, [
    warmup(20, 10),
    set(kg as number, reps as number),
    set(kg as number, reps as number),
    set((kg as number) - 5, 10),
  ]),
);

/** Pull-ups twice: reps only, then with 5 kg added. */
export const pullUpHistory: ExerciseSession[] = [
  session("2026-11-19T18:00:00Z", [set(null, 6), set(null, 5), set(null, 5)], "Full body B"),
  session("2026-11-26T18:00:00Z", [set(5, 5), set(null, 7), set(null, 6)], "Full body B"),
];
