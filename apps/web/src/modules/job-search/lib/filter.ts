import type { Application } from "@repo/shared/job-search";
import { textOf } from "./html";
import { isInPlay, lastActivity, silenceOf, statusOf } from "./status";

/** `active` is draft, sent or waiting, minus the ones quiet for two months; `ghosted` and `ignored` are the quiet ones. */
export type StatusFilter =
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

/** Each list holds the picked chips; an empty list means any. */
export type ListFilters = {
  query: string;
  status: StatusFilter[];
  /** Source names. */
  source: string[];
  /** CV version ids. */
  cv: string[];
  sort: SortKey;
};

export const NO_FILTERS: ListFilters = {
  query: "",
  status: [],
  source: [],
  cv: [],
  sort: "activity",
};

/** What the list opens with: only the applications still in play. */
export const DEFAULT_FILTERS: ListFilters = { ...NO_FILTERS, status: ["active"] };

export const isFiltered = (f: ListFilters) =>
  f.query.trim() !== "" || f.status.length > 0 || f.source.length > 0 || f.cv.length > 0;

const anyOf = <V>(picked: V[], value: V) => picked.length === 0 || picked.includes(value);

export function matchesStatus(app: Application, status: StatusFilter, today: string): boolean {
  if (status === "active") return isInPlay(app, today);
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
        (f.status.length === 0 || f.status.some((s) => matchesStatus(app, s, today))) &&
        anyOf(f.source, app.source || "Unknown") &&
        anyOf(f.cv, app.cvId) &&
        (!query || haystack(app).includes(query)),
    )
    .sort(SORTS[f.sort]);
}
