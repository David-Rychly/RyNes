import { z } from "zod";
import { ApplicationInput, type Application, type Cv } from "@repo/shared/job-search";
import { isBlankHtml } from "./html";

/** Formatted text from the editor; an emptied editor counts as no text. */
const richText = z
  .string()
  .transform((html) => (isBlankHtml(html) ? "" : html))
  .pipe(ApplicationInput.shape.posting);

/** The application form: an `ApplicationInput`, with the editors' leftover markup cleared. */
export const ApplicationDraftSchema = ApplicationInput.extend({
  posting: richText,
  coverLetter: richText,
});

/** The application form's fields as typed. */
export type ApplicationDraft = z.input<typeof ApplicationDraftSchema>;

/** What the form starts with: the application, or a blank one applied today with the newest CV version. */
export function toDraft(app: Application | null, cvs: Cv[], today: string): ApplicationDraft {
  if (app) {
    const {
      company,
      source,
      appliedOn,
      isDraft,
      link,
      description,
      note,
      posting,
      coverLetter,
      cvId,
      contacts,
      events,
    } = app;
    return {
      company,
      source,
      appliedOn,
      isDraft,
      link,
      description,
      note,
      posting,
      coverLetter,
      cvId,
      contacts,
      events,
    };
  }
  const newest = [...cvs].sort((a, b) => b.addedOn.localeCompare(a.addedOn))[0];
  return {
    company: "",
    source: "",
    appliedOn: today,
    isDraft: false,
    link: "",
    description: "",
    note: "",
    posting: "",
    coverLetter: "",
    cvId: newest?.id ?? null,
    contacts: [],
    events: [],
  };
}

/** The draft as a saved application would be, steps by day, for working out its status. */
export const draftAsApplication = (draft: ApplicationDraft): Application => ({
  ...draft,
  id: "",
  events: [...draft.events].sort((a, b) => a.day.localeCompare(b.day)),
});
