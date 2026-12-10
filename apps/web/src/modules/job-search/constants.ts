import type { Outcome, Status } from "@repo/shared/job-search";
import type { SortKey, StatusFilter } from "./lib";

/** The module's pages, as tabs under its header. */
export const SECTIONS = [
  { href: "/job-search", label: "Overview" },
  { href: "/job-search/applications", label: "Applications" },
  { href: "/job-search/cvs", label: "CV versions" },
] as const;

export const STATUS_LABEL: Record<Status, string> = {
  draft: "Draft",
  sent: "Sent",
  waiting: "Waiting",
  offer: "Offer",
  denied: "Denied",
  withdrawn: "Withdrawn",
};

export const OUTCOME_OPTIONS: { value: Outcome; label: string }[] = [
  { value: "waiting", label: "Waiting" },
  { value: "offer", label: "Offer" },
  { value: "denied", label: "Denied" },
  { value: "withdrawn", label: "Withdrawn" },
];

export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Still in play" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "waiting", label: "Waiting" },
  { value: "offer", label: "Offer" },
  { value: "denied", label: "Denied" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "ghosted", label: "Ghosted" },
  { value: "ignored", label: "Ignored" },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest applied" },
  { value: "oldest", label: "Oldest applied" },
  { value: "activity", label: "Latest activity" },
  { value: "company", label: "Company A to Z" },
];

/** Quick ways to add a step; "Denied because " leaves room for the reason. */
export const STEP_PRESETS: { label: string; description: string; outcome: Outcome }[] = [
  { label: "Contacted by recruiter", description: "Contacted by recruiter", outcome: "waiting" },
  { label: "Call with recruiter", description: "Call with recruiter", outcome: "waiting" },
  { label: "Interview", description: "Interview", outcome: "waiting" },
  { label: "Offer", description: "Offer", outcome: "offer" },
  { label: "Denied because…", description: "Denied because ", outcome: "denied" },
];

/** Offered as the source, next to the ones already used. */
export const SOURCE_SUGGESTIONS = [
  "jobs.cz",
  "LinkedIn",
  "StartupJobs",
  "Referral",
  "Company site",
  "Welcome to the Jungle",
];
