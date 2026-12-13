import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Application, ApplicationInput, Cv } from "@repo/shared/job-search";
import type { ApplicationRepository, CvRepository } from "../repository";
import { createApplicationsService } from "./applications";
import { createCvsService } from "./cvs";
import { CV_IN_USE, DRAFT_WITH_STEPS, JobSearchError, NO_APPLICATION, NO_CV } from "./errors";

const ME = "u1";
const SOMEONE_ELSE = "u2";

const input = (extra: Partial<ApplicationInput> = {}): ApplicationInput => ({
  company: "Mews",
  source: "Company site",
  appliedOn: "2026-10-13",
  isDraft: false,
  link: "",
  description: "",
  note: "",
  contacts: [],
  posting: "",
  coverLetter: "",
  cvId: null,
  events: [],
  ...extra,
});

const cv: Cv = {
  id: "cv1",
  description: "Fullstack, Next.js project first",
  addedOn: "2026-10-14",
  fileName: "cv-fullstack.pdf",
  sizeBytes: 200_000,
  url: "https://res.cloudinary.com/demo/raw/upload/cv-fullstack.pdf",
  usedBy: 0,
};

function cvRepo(rows: (Cv & { owner: string })[]): CvRepository {
  const mine = (userId: string, id: string) => rows.find((c) => c.owner === userId && c.id === id);
  return {
    list: async (userId) => rows.filter((c) => c.owner === userId),
    find: async (userId, id) => mine(userId, id),
    create: async () => assert.fail("not used"),
    update: async () => assert.fail("not used"),
    remove: async (userId, id) => Boolean(mine(userId, id)),
  };
}

function appRepo(): ApplicationRepository & { saved: Application[] } {
  const saved: Application[] = [];
  return {
    saved,
    list: async () => saved,
    find: async (_userId, id) => saved.find((a) => a.id === id),
    create: async (_userId, data) => {
      const app = { ...data, id: `a${saved.length + 1}` };
      saved.push(app);
      return app;
    },
    update: async (_userId, id, data) => {
      const i = saved.findIndex((a) => a.id === id);
      if (i < 0) return undefined;
      saved[i] = { ...data, id };
      return saved[i];
    },
    remove: async () => false,
  };
}

describe("applications", () => {
  it("keeps steps oldest first, same-day steps in the order given", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    const app = await service.create(
      ME,
      input({
        events: [
          {
            day: "2026-11-06",
            description: "Take-home task sent back",
            detail: "",
            outcome: "waiting",
          },
          { day: "2026-10-20", description: "Call with recruiter", detail: "", outcome: "waiting" },
          { day: "2026-11-06", description: "Second call", detail: "", outcome: "waiting" },
        ],
      }),
    );
    assert.deepEqual(
      app.events.map((e) => e.description),
      ["Call with recruiter", "Take-home task sent back", "Second call"],
    );
  });

  it("only takes the person's own CV versions", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([{ ...cv, owner: SOMEONE_ELSE }]));
    await assert.rejects(
      service.create(ME, input({ cvId: "cv1" })),
      new JobSearchError(400, NO_CV),
    );
  });

  it("says when an application is gone", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    await assert.rejects(service.get(ME, "nope"), new JobSearchError(404, NO_APPLICATION));
    await assert.rejects(
      service.update(ME, "nope", input()),
      new JobSearchError(404, NO_APPLICATION),
    );
  });
});

describe("drafts", () => {
  const step = {
    day: "2026-10-20",
    description: "Call with recruiter",
    detail: "",
    outcome: "waiting",
  } as const;

  it("saves a draft and reads it back as one", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    const created = await service.create(ME, input({ isDraft: true }));
    assert.equal((await service.get(ME, created.id)).isDraft, true);
  });

  it("refuses a draft with steps", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    await assert.rejects(
      service.create(ME, input({ isDraft: true, events: [step] })),
      new JobSearchError(400, DRAFT_WITH_STEPS),
    );
  });

  it("refuses steps added to a draft by editing it", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    const draft = await service.create(ME, input({ isDraft: true }));
    await assert.rejects(
      service.update(ME, draft.id, input({ isDraft: true, events: [step] })),
      new JobSearchError(400, DRAFT_WITH_STEPS),
    );
  });

  it("takes steps once the draft is marked as sent", async () => {
    const service = createApplicationsService(appRepo(), cvRepo([]));
    const draft = await service.create(ME, input({ isDraft: true }));
    const sent = await service.update(ME, draft.id, input({ isDraft: false, events: [step] }));
    assert.equal(sent.isDraft, false);
    assert.equal(sent.events.length, 1);
  });
});

describe("CV versions", () => {
  it("keeps a version an application sent", async () => {
    const service = createCvsService(cvRepo([{ ...cv, usedBy: 2, owner: ME }]));
    await assert.rejects(service.remove(ME, "cv1"), new JobSearchError(400, CV_IN_USE));
  });

  it("removes an unused version", async () => {
    const service = createCvsService(cvRepo([{ ...cv, owner: ME }]));
    await service.remove(ME, "cv1");
  });

  it("doesn't find another person's version", async () => {
    const service = createCvsService(cvRepo([{ ...cv, owner: SOMEONE_ELSE }]));
    await assert.rejects(service.remove(ME, "cv1"), new JobSearchError(404, NO_CV));
  });
});
