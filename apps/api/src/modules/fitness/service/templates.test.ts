import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Exercise, SetTarget, Template, TemplateInput } from "@repo/shared/fitness";
import type { ExerciseRepository, TemplateRepository } from "../repository";
import { FitnessError } from "./errors";
import { copyName, fitSet } from "./sets";
import { createTemplatesService } from "./templates";

const exercise = (id: string, extra: Partial<Exercise> = {}): Exercise => ({
  id,
  name: `Exercise ${id}`,
  description: "",
  bodyPart: "shoulders",
  alsoWorks: [],
  equipment: "machine",
  tracking: "weight",
  movement: "Shoulder press",
  videoUrl: null,
  imageUrl: null,
  guide: null,
  ...extra,
});
const set = (extra: Partial<SetTarget> = {}): SetTarget => ({
  warmup: false,
  kg: 20,
  reps: 10,
  seconds: null,
  ...extra,
});
const input = (exerciseId = "e1"): TemplateInput => ({
  name: "Full body",
  note: "",
  exercises: [{ exerciseId, restSeconds: 90, supersetWithPrevious: false, sets: [set()] }],
});

const exerciseRepo = (list: Exercise[]) => ({ list: async () => list }) as ExerciseRepository;

function templateRepo(start: Template[] = []): TemplateRepository {
  const rows = [...start];
  const build = (data: TemplateInput, ownerId: string, id: string): Template => ({
    ...data,
    id,
    ownerId,
    ownerName: ownerId,
    exercises: data.exercises.map((e) => ({ ...e, exercise: exercise(e.exerciseId) })),
  });
  return {
    list: async () =>
      rows.map((t) => ({ ...t, exercises: t.exercises.map((e) => e.exercise.name), setCount: 0 })),
    find: async (id) => rows.find((t) => t.id === id),
    create: async (data, userId) => {
      const row = build(data, userId, `t${rows.length + 1}`);
      rows.push(row);
      return row;
    },
    update: async (id, data) => {
      const i = rows.findIndex((t) => t.id === id);
      if (i < 0) return undefined;
      rows[i] = build(data, rows[i]!.ownerId, id);
      return rows[i];
    },
    remove: async (id) => rows.some((t) => t.id === id),
  };
}

describe("fitSet", () => {
  it("keeps only a time for timed exercises", () => {
    const fitted = fitSet(set({ seconds: 45 }), { name: "Plank", tracking: "time" });
    assert.deepEqual(fitted, set({ seconds: 45, reps: null }));
  });

  it("asks for reps when a set has none", () => {
    assert.throws(
      () => fitSet(set({ reps: null }), { name: "Dip", tracking: "bodyweight" }),
      FitnessError,
    );
  });
});

describe("copyName", () => {
  it("keeps the name when it's free and numbers it when it isn't", () => {
    assert.equal(copyName("Push", ["Legs"]), "Push");
    assert.equal(copyName("Push", ["push", "Push (2)"]), "Push (3)");
  });
});

describe("templates service", () => {
  it("won't plan an exercise that isn't on the list", async () => {
    const service = createTemplatesService(templateRepo(), exerciseRepo([exercise("e1")]));
    await assert.rejects(service.create(input("gone"), "u1"), FitnessError);
  });

  it("keeps an exercise the template had after it left the list", async () => {
    const repo = templateRepo();
    const created = await createTemplatesService(repo, exerciseRepo([exercise("e1")])).create(
      input(),
      "u1",
    );
    const later = createTemplatesService(repo, exerciseRepo([]));
    const saved = await later.update(created.id, { ...input(), name: "Monday" }, "u1");
    assert.equal(saved.name, "Monday");
  });

  it("lets only the owner change a template", async () => {
    const repo = templateRepo();
    const service = createTemplatesService(repo, exerciseRepo([exercise("e1")]));
    const created = await service.create(input(), "jana");
    await assert.rejects(
      service.update(created.id, input(), "david"),
      (err: FitnessError) => err.status === 403,
    );
    await assert.rejects(
      service.remove(created.id, "david"),
      (err: FitnessError) => err.status === 403,
    );
  });

  it("copies someone's template for the person, numbered when the name is taken", async () => {
    const service = createTemplatesService(templateRepo(), exerciseRepo([exercise("e1")]));
    const theirs = await service.create(input(), "jana");
    await service.create(input(), "david");
    const copy = await service.copy(theirs.id, "david");
    assert.equal(copy.ownerId, "david");
    assert.equal(copy.name, "Full body (2)");
    assert.equal(copy.exercises[0]?.exerciseId, "e1");
  });
});
