import type { Application } from "@repo/shared/job-search";
import { textOf } from "./html";
import { isInPlay, lastActivity, silenceOf, statusOf } from "./status";

/** `active` is sent or waiting; `ghosted` and `ignored` are the quiet ones. */
export type StatusFilter =
  | "all"
  | "active"
  | "draft"
  | "sent"
  | "waiting"
  | "offer"
  | "denied"
  | "withdrawn"
  | "ghosted"
  | "ignored";
export type SortKey = "newest" | "oldest" | "activity" | "company";

export type ListFilters = {
  query: string;
  status: StatusFilter;
  /** "all" or a source name. */
  source: string;
  /** "all" or a CV version id. */
  cv: string;
  sort: SortKey;
};

export const NO_FILTERS: ListFilters = {
  query: "",
  status: "all",
  source: "all",
  cv: "all",
  sort: "newest",
};

export const isFiltered = (f: ListFilters) =>
  f.query.trim() !== "" || f.status !== "all" || f.source !== "all" || f.cv !== "all";

export function matchesStatus(app: Application, status: StatusFilter, today: string): boolean {
  if (status === "all") return true;
  if (status === "active") return isInPlay(app);
  if (status === "ghosted" || status === "ignored") return silenceOf(app, today)?.kind === status;
  return statusOf(app) === status;
}

/** Company, source, description, note, contacts, the posting, the cover letter and every step's note and detail. */
const haystack = (app: Application) =>
  [
    app.company,
    app.source,
    app.description,
    app.note,
    textOf(app.posting),
    textOf(app.coverLetter),
    ...app.contacts.flatMap((c) => [c.name, c.email, c.phone, c.role, c.company]),
    ...app.events.flatMap((e) => [e.description, e.detail]),
  ]
    .join(" ")
    .toLowerCase();

const SORTS: Record<SortKey, (a: Application, b: Application) => number> = {
  newest: (a, b) => b.appliedOn.localeCompare(a.appliedOn),
  oldest: (a, b) => a.appliedOn.localeCompare(b.appliedOn),
  activity: (a, b) => lastActivity(b).localeCompare(lastActivity(a)),
  company: (a, b) => a.company.localeCompare(b.company),
};

export function filterApplications(
  apps: Application[],
  f: ListFilters,
  today: string,
): Application[] {
  const query = f.query.trim().toLowerCase();
  return apps
    .filter(
      (app) =>
        matchesStatus(app, f.status, today) &&
        (f.source === "all" || (app.source || "Unknown") === f.source) &&
        (f.cv === "all" || app.cvId === f.cv) &&
        (!query || haystack(app).includes(query)),
    )
    .sort(SORTS[f.sort]);
}
