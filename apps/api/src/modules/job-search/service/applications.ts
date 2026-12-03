import type { Application, ApplicationInput } from "@repo/shared/job-search";
import type { ApplicationRepository, CvRepository } from "../repository";
import { JobSearchError, NO_APPLICATION, NO_CV } from "./errors";

/** Steps oldest first; the same day keeps the order they were given in. */
const tidy = (input: ApplicationInput): ApplicationInput => ({
  ...input,
  events: input.events
    .map((e, i) => ({ e, i }))
    .sort((a, b) => a.e.day.localeCompare(b.e.day) || a.i - b.i)
    .map(({ e }) => e),
});

export function createApplicationsService(apps: ApplicationRepository, cvs: CvRepository) {
  /** A CV version the application points at must be one of the person's own. */
  async function checkCv(userId: string, input: ApplicationInput) {
    if (input.cvId && !(await cvs.find(userId, input.cvId))) throw new JobSearchError(400, NO_CV);
  }

  return {
    list: (userId: string): Promise<Application[]> => apps.list(userId),

    async get(userId: string, id: string): Promise<Application> {
      const app = await apps.find(userId, id);
      if (!app) throw new JobSearchError(404, NO_APPLICATION);
      return app;
    },

    async create(userId: string, input: ApplicationInput): Promise<Application> {
      await checkCv(userId, input);
      return apps.create(userId, tidy(input));
    },

    async update(userId: string, id: string, input: ApplicationInput): Promise<Application> {
      await checkCv(userId, input);
      const app = await apps.update(userId, id, tidy(input));
      if (!app) throw new JobSearchError(404, NO_APPLICATION);
      return app;
    },

    async remove(userId: string, id: string): Promise<void> {
      if (!(await apps.remove(userId, id))) throw new JobSearchError(404, NO_APPLICATION);
    },
  };
}
