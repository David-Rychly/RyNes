import { drizzleApplicationRepository, drizzleCvRepository } from "../drizzle-repository";
import { createApplicationsService } from "./applications";
import { createCvsService } from "./cvs";

export { JobSearchError } from "./errors";

export const applicationsService = createApplicationsService(
  drizzleApplicationRepository,
  drizzleCvRepository,
);
export const cvsService = createCvsService(drizzleCvRepository);
