import type { Application, ApplicationInput, Cv, CvInput } from "@repo/shared/job-search";

// Every method works on one person's own job search: rows of other people are never found.

export interface ApplicationRepository {
  /** Newest application first, each with its events oldest first. */
  list(userId: string): Promise<Application[]>;
  find(userId: string, id: string): Promise<Application | undefined>;
  create(userId: string, input: ApplicationInput): Promise<Application>;
  /** Replaces the application, its events and its contacts. Undefined when there's no such application. */
  update(userId: string, id: string, input: ApplicationInput): Promise<Application | undefined>;
  /** False when there's no such application. */
  remove(userId: string, id: string): Promise<boolean>;
}

export interface CvRepository {
  /** Newest version first, each with how many applications sent it. */
  list(userId: string): Promise<Cv[]>;
  find(userId: string, id: string): Promise<Cv | undefined>;
  create(userId: string, input: CvInput): Promise<Cv>;
  /** Undefined when there's no such version. */
  update(userId: string, id: string, input: CvInput): Promise<Cv | undefined>;
  /** False when there's no such version. Only call it for a version no application sent. */
  remove(userId: string, id: string): Promise<boolean>;
}
