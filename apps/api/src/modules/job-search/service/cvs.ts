import type { Cv, CvInput } from "@repo/shared/job-search";
import type { CvRepository } from "../repository";
import { CV_IN_USE, JobSearchError, NO_CV } from "./errors";

export function createCvsService(cvs: CvRepository) {
  return {
    list: (userId: string): Promise<Cv[]> => cvs.list(userId),

    create: (userId: string, input: CvInput): Promise<Cv> => cvs.create(userId, input),

    async update(userId: string, id: string, input: CvInput): Promise<Cv> {
      const cv = await cvs.update(userId, id, input);
      if (!cv) throw new JobSearchError(404, NO_CV);
      return cv;
    },

    /** Only a version no application sent can go, so every application keeps its CV. */
    async remove(userId: string, id: string): Promise<void> {
      const cv = await cvs.find(userId, id);
      if (!cv) throw new JobSearchError(404, NO_CV);
      if (cv.usedBy > 0) throw new JobSearchError(400, CV_IN_USE);
      await cvs.remove(userId, id);
    },
  };
}
