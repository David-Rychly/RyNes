import {
  ApplicationInput,
  type Application,
  type Cv,
  type JobEvent,
} from "@repo/shared/job-search";
import { isBlankHtml } from "./html";

/** A step as the form edits it, with a key that stays put while steps are added and removed. */
export type EventDraft = JobEvent & { key: string };
export type ApplicationDraft = Omit<ApplicationInput, "events"> & { events: EventDraft[] };

/** What the form starts with: the application, or a blank one applied today with the newest CV version. */
export function toDraft(app: Application | null, cvs: Cv[], today: string): ApplicationDraft {
  if (app) {
    const { company, source, appliedOn, link, posting, coverLetter, cvId, events } = app;
    const steps = events.map((e, i) => ({ ...e, key: `e${i}` }));
    return { company, source, appliedOn, link, posting, coverLetter, cvId, events: steps };
  }
  const newest = [...cvs].sort((a, b) => b.addedOn.localeCompare(a.addedOn))[0];
  return {
    company: "",
    source: "",
    appliedOn: today,
    link: "",
    posting: "",
    coverLetter: "",
    cvId: newest?.id ?? null,
    events: [],
  };
}

/** The draft checked against the contract; an emptied editor counts as no text. */
export function parseDraft(draft: ApplicationDraft) {
  const { events, posting, coverLetter, ...rest } = draft;
  return ApplicationInput.safeParse({
    ...rest,
    posting: isBlankHtml(posting) ? "" : posting,
    coverLetter: isBlankHtml(coverLetter) ? "" : coverLetter,
    events: events.map(({ day, description, outcome }) => ({ day, description, outcome })),
  });
}

/** The draft as a saved application would be, steps by day, for working out its status. */
export const draftAsApplication = (draft: ApplicationDraft): Application => ({
  ...draft,
  id: "",
  events: [...draft.events].sort((a, b) => a.day.localeCompare(b.day)),
});
