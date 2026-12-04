import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Exercise, ExerciseInput } from "@repo/shared/fitness";
import type { ExerciseRepository } from "../repository";
import { FitnessError } from "./errors";
import { createExercisesService, tidy } from "./exercises";

const input = (extra: Partial<ExerciseInput> = {}): ExerciseInput => ({
  name: "Dumbbell shoulder press",
  description: "",
  bodyPart: "shoulders",
  alsoWorks: [],
  equipment: "dumbbell",
  tracking: "weight",
  movement: "Shoulder press",
  videoUrl: null,
  imageUrl: null,
  guide: null,
  ...extra,
});

const machine: Exercise = {
  ...input({ name: "Machine shoulder press", equipment: "machine" }),
  id: "m1",
};

function memoryRepo(start: Exercise[]): ExerciseRepository {
  let rows = [...start];
  return {
    list: async () => rows,
    find: async (id) => rows.find((e) => e.id === id),
    findMany: async (ids) => rows.filter((e) => ids.includes(e.id)),
    create: async (data) => {
      const row = { ...data, id: `new${rows.length}` };
      rows.push(row);
      return row;
    },
    update: async (id, data) => {
      if (!rows.some((e) => e.id === id)) return undefined;
      rows = rows.map((e) => (e.id === id ? { ...data, id } : e));
      return { ...data, id };
    },
    remove: async (id) => rows.some((e) => e.id === id),
  };
}

describe("tidy", () => {
  it("drops the main muscle and repeats from the other muscles", () => {
    const result = tidy(input({ alsoWorks: ["triceps", "shoulders", "triceps"] }), []);
    assert.deepEqual(result.alsoWorks, ["triceps"]);
  });

  it("matches the movement to one already on the list, ignoring case", () => {
    assert.equal(tidy(input({ movement: "shoulder PRESS" }), [machine]).movement, "Shoulder press");
  });

  it("keeps a new movement as typed", () => {
    assert.equal(tidy(input({ movement: "Landmine press" }), [machine]).movement, "Landmine press");
  });
});

describe("exercises service", () => {
  it("won't add a second exercise with the same name", async () => {
    const service = createExercisesService(memoryRepo([machine]));
    await assert.rejects(
      service.create(input({ name: "machine Shoulder Press" }), "u1"),
      FitnessError,
    );
  });

  it("lets an exercise keep its own name when saved", async () => {
    const service = createExercisesService(memoryRepo([machine]));
    const saved = await service.update("m1", {
      ...machine,
      description: "Seat at shoulder height.",
    });
    assert.equal(saved.description, "Seat at shoulder height.");
  });

  it("answers 404 for an exercise that isn't there", async () => {
    const service = createExercisesService(memoryRepo([]));
    await assert.rejects(service.find("nope"), (err: FitnessError) => err.status === 404);
  });
});
