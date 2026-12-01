import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimatedMax, sessionBest, type DoneSet, type Exercise } from "@repo/shared/fitness";
import type { DoneRow, ExerciseRepository, WorkoutRepository, WorkoutRow } from "../repository";
import { FitnessError } from "./errors";
import { createHistoryService } from "./history";

const press = { id: "press", name: "Overhead press", tracking: "weight" } as Exercise;
const pullUp = { id: "pull", name: "Pull-up", tracking: "bodyweight" } as Exercise;
const exercises = {
  findMany: async (ids: string[]) => [press, pullUp].filter((e) => ids.includes(e.id)),
} as ExerciseRepository;

const set = (kg: number | null, reps: number, warmup = false): DoneSet => ({
  warmup,
  kg,
  reps,
  seconds: null,
});

// David's three workouts: Monday and Wednesday of one week (Prague), and Monday the week after.
const rows: WorkoutRow[] = [
  ["w1", "2026-11-23T17:00:00Z", "2026-11-23T18:00:00Z"],
  ["w2", "2026-11-25T17:00:00Z", "2026-11-25T17:45:00Z"],
  ["w3", "2026-11-30T17:00:00Z", "2026-11-30T17:58:00Z"],
].map(([id, startedAt, finishedAt]) => ({
  id: id!,
  userId: "david",
  name: "Push",
  note: "",
  startedAt: startedAt!,
  finishedAt: finishedAt!,
}));

const done: DoneRow[] = [
  ["w1", "press", [set(20, 10, true), set(50, 8), set(50, 8)]],
  ["w1", "pull", [set(null, 8)]],
  ["w2", "press", [set(52.5, 6), set(50, 8)]],
  ["w3", "press", [set(55, 6), set(55, 6)]],
  ["w3", "pull", [set(null, 6)]],
].map(([workoutId, exerciseId, sets]) => ({
  workoutId: workoutId as string,
  workoutName: "Push",
  finishedAt: rows.find((r) => r.id === workoutId)!.finishedAt,
  exerciseId: exerciseId as string,
  supersetWithPrevious: false,
  sets: sets as DoneSet[],
}));

function setup() {
  const removed: string[] = [];
  const workouts = {
    list: async (_userId, { before, after, limit }) =>
      rows
        .filter((r) => (!before || r.finishedAt < before) && (!after || r.finishedAt >= after))
        .reverse()
        .slice(0, limit),
    find: async (id) => rows.find((r) => r.id === id),
    done: async (_userId, exerciseId) =>
      done.filter((d) => !exerciseId || d.exerciseId === exerciseId),
    remove: async (id) => {
      removed.push(id);
      return true;
    },
  } as Partial<WorkoutRepository> as WorkoutRepository;
  return { removed, service: createHistoryService(workouts, exercises) };
}

describe("progress", () => {
  it("guesses a one-rep max and picks the best working set", () => {
    assert.equal(estimatedMax(100, 1), 100);
    assert.equal(estimatedMax(50, 8), 63.3);
    assert.deepEqual(
      sessionBest([set(60, 1, true), set(50, 5), set(50, 8)], "topKg")?.set,
      set(50, 8),
    );
    assert.equal(sessionBest([set(50, 8), set(50, 8)], "volume")?.value, 800);
    assert.equal(sessionBest([set(null, 8)], "topKg"), null);
  });
});

describe("history service", () => {
  it("counts the bests each workout beat, but not a first time", async () => {
    const { service } = setup();
    const { workouts, next } = await service.page("david");
    assert.equal(next, null);
    assert.deepEqual(
      workouts.map((w) => [w.id, w.records, w.setCount, w.volumeKg]),
      [
        // Heavier press: est. max and top weight; volume and fewer pull-ups are no record.
        ["w3", 2, 3, 660],
        // 52,5 × 6 is the heaviest yet; its max only ties 50 × 8, and a tie is no record.
        ["w2", 1, 2, 715],
        ["w1", 0, 3, 800],
      ],
    );
  });

  it("sums up the week from Monday in Prague", async () => {
    const { service } = setup();
    const { week, recent } = await service.overview("david", new Date("2026-12-02T10:00:00Z"));
    assert.deepEqual(week, { workouts: 1, minutes: 58, volumeKg: 660 });
    assert.deepEqual(
      recent.map((w) => w.id),
      ["w3", "w2", "w1"],
    );
  });

  it("shows a workout with the records per exercise, only to its owner", async () => {
    const { service, removed } = setup();
    const detail = await service.find("w3", "david");
    assert.deepEqual(
      detail.exercises.map((e) => [e.exercise.name, e.records]),
      [
        ["Overhead press", ["estMax", "topKg"]],
        ["Pull-up", []],
      ],
    );
    await assert.rejects(service.find("w3", "jana"), FitnessError);
    await assert.rejects(service.remove("w3", "jana"), FitnessError);
    await service.remove("w3", "david");
    assert.deepEqual(removed, ["w3"]);
  });
});
