import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Exercise, Template, WorkoutInput } from "@repo/shared/fitness";
import type { ExerciseRepository, TemplateRepository, WorkoutRepository } from "../repository";
import { FitnessError } from "./errors";
import { createWorkoutsService } from "./workouts";

const press = { id: "e1", name: "Machine shoulder press", tracking: "weight" } as Exercise;
const exercises = {
  findMany: async (ids: string[]) => [press].filter((e) => ids.includes(e.id)),
} as ExerciseRepository;
const templates = {
  find: async (id: string) =>
    id === "mine"
      ? ({ id, ownerId: "david" } as Template)
      : id === "janas"
        ? ({ id, ownerId: "jana" } as Template)
        : undefined,
} as TemplateRepository;

function setup() {
  const saved: WorkoutInput[] = [];
  const workouts = {
    create: async (input) => {
      saved.push(input);
      return "w1";
    },
    lastSets: async () => [],
  } as Partial<WorkoutRepository> as WorkoutRepository;
  return { saved, service: createWorkoutsService(workouts, exercises, templates) };
}

const input = (extra: Partial<WorkoutInput> = {}): WorkoutInput => ({
  templateId: "mine",
  name: "Full body A",
  note: "",
  startedAt: "2026-11-30T17:00:00+01:00",
  finishedAt: "2026-11-30T18:00:00+01:00",
  exercises: [
    {
      exerciseId: "e1",
      supersetWithPrevious: false,
      sets: [{ warmup: false, kg: 30, reps: 10, seconds: 40 }],
    },
  ],
  ...extra,
});

describe("workouts service", () => {
  it("saves the sets with only the numbers the exercise tracks", async () => {
    const { saved, service } = setup();
    assert.deepEqual(await service.create(input(), "david"), { id: "w1" });
    assert.equal(saved[0]?.exercises[0]?.sets[0]?.seconds, null);
    assert.equal(saved[0]?.templateId, "mine");
  });

  it("keeps the workout but drops a template that's gone or someone else's", async () => {
    const { saved, service } = setup();
    await service.create(input({ templateId: "deleted" }), "david");
    await service.create(input({ templateId: "janas" }), "david");
    assert.deepEqual(
      saved.map((w) => w.templateId),
      [null, null],
    );
  });

  it("refuses an exercise that doesn't exist and a finish before the start", async () => {
    const { service } = setup();
    const unknown = input({
      exercises: [
        { exerciseId: "nope", supersetWithPrevious: false, sets: input().exercises[0]!.sets },
      ],
    });
    await assert.rejects(service.create(unknown, "david"), FitnessError);
    await assert.rejects(
      service.create(input({ finishedAt: "2026-11-30T16:00:00+01:00" }), "david"),
      FitnessError,
    );
  });
});
