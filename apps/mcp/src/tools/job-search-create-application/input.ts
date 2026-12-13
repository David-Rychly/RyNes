import { todayKey } from "@repo/shared/days";
import { ApplicationInput } from "@repo/shared/job-search";
import { z } from "zod";

// Built from the contract, so the limits and messages can't drift. The descriptions are how Claude learns what
// goes where; a default makes a field optional for Claude.

const field = ApplicationInput.shape;

/** What the app keeps when it shows the text (apps/web/src/modules/job-search/lib/html.ts). */
const HTML =
  "Simple HTML. Only p, br, h3, b, i, u, ul, ol, li, blockquote and a (http/https links) are kept; other tags " +
  "such as tables and spans are reduced to their text. Use h3 for headings and ul/li for lists.";

const CoverLetterVersion = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give the version a short title.")
    .max(80, "Keep the title under 80 characters.")
    .describe("What makes this version different, such as Short and direct. Plain text."),
  html: z.string().describe(`The letter. ${HTML}`),
});

export const Input = ApplicationInput.omit({ posting: true, coverLetter: true, cvId: true }).extend({
  company: field.company.describe("The hiring company's name, as it calls itself."),
  isDraft: field.isDraft
    .default(true)
    .describe("True for a job the user hasn't applied to yet. False only for one already sent (an import)."),
  // A function, so it's today when the tool runs, not the day the server started.
  appliedOn: field.appliedOn
    .default(() => todayKey(new Date()))
    .describe("YYYY-MM-DD. The day applied, or for a draft the day saved. Leave out for today."),
  source: field.source
    .default("")
    .describe("Where the job was found, such as jobs.cz, LinkedIn, Startupjobs, a referral."),
  link: field.link.default("").describe("The job posting's address, starting with https://."),
  description: field.description
    .default("")
    .describe("One line on the job: role, place, remote or not, salary if given. Under 200 characters."),
  note: field.note.default("").describe("Anything worth remembering about this application. Plain text."),
  contacts: field.contacts
    .default([])
    .describe("People named in the posting, such as a recruiter. Leave empty when none is named."),
  events: field.events
    .default([])
    .describe("Steps after applying, oldest first. Must be empty for a draft."),
  postingHtml: z.string().default("").describe(`The job posting itself. ${HTML}`),
  coverLetters: z
    .array(CoverLetterVersion)
    .max(4, "Keep it to 4 cover letter versions.")
    .default([])
    .describe("Cover letter versions for the user to pick from, 0 to 4."),
});
export type Input = z.infer<typeof Input>;
