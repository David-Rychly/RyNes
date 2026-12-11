import { z } from "zod";
import { DayKey } from "./days";

// Job search: one person's job applications, what happened with each, and the CV versions they sent.

/** How a step in an application ended. The latest step's outcome is the application's status. */
export const Outcome = z.enum(["waiting", "offer", "denied", "withdrawn"]);
export type Outcome = z.infer<typeof Outcome>;

/** "draft" for a job you haven't applied to yet; "sent" while nothing has happened since applying. */
export const Status = z.enum(["draft", "sent", ...Outcome.options]);
export type Status = z.infer<typeof Status>;

/** One thing that happened after applying: a recruiter's call, an interview, an offer. */
export const JobEvent = z.object({
  day: DayKey,
  description: z
    .string()
    .trim()
    .min(1, "Say what happened.")
    .max(300, "Keep it under 300 characters."),
  outcome: Outcome,
  /** More about the step, such as the text of an email you received. Plain text, or empty. */
  detail: z.string().max(20_000, "That text is too long."),
});
export type JobEvent = z.infer<typeof JobEvent>;

/** Someone to talk to about an application: a recruiter, a hiring manager, a person at an agency. */
export const Contact = z.object({
  name: z.string().trim().min(1, "Add their name.").max(120, "Keep the name under 120 characters."),
  email: z
    .string()
    .trim()
    .max(200, "That email is too long.")
    .refine(
      (v) => v === "" || z.email().safeParse(v).success,
      "That doesn't look like an email address.",
    ),
  phone: z.string().trim().max(40, "Keep the phone number under 40 characters."),
  /** Their position, e.g. Recruiter, or empty. */
  role: z.string().trim().max(120, "Keep the position under 120 characters."),
  /** Their company, for when it isn't the one hiring (an agency), or empty. */
  company: z.string().trim().max(120, "Keep the company under 120 characters."),
});
export type Contact = z.infer<typeof Contact>;

/** Rich text (a pasted job posting, a cover letter), kept as simple HTML. */
const RichText = z.string().max(100_000, "That text is too long.");

const Link = z
  .string()
  .trim()
  .max(2000, "That link is too long.")
  .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Start the link with https://");

export const ApplicationInput = z.object({
  company: z
    .string()
    .trim()
    .min(1, "Add the company name so you can find it later.")
    .max(120, "Keep the name under 120 characters."),
  /** Where the job was found: jobs.cz, LinkedIn, a referral. */
  source: z.string().trim().max(80, "Keep the source under 80 characters."),
  /** True for a job you've saved but not applied to yet. */
  isDraft: z.boolean(),
  /** The day you applied, or for a draft, the day you saved it. */
  appliedOn: DayKey,
  /** The job posting's address, or empty. */
  link: Link,
  /** A line on what the job is, or empty. */
  description: z.string().trim().max(200, "Keep it under 200 characters."),
  /** Anything worth remembering about this application, or empty. */
  note: z.string().trim().max(5000, "Keep the note under 5000 characters."),
  posting: RichText,
  coverLetter: RichText,
  /** The CV version sent, or null. */
  cvId: z.string().nullable(),
  /** In the order the person gave them. */
  contacts: z.array(Contact).max(20, "Keep it to 20 contacts."),
  /** Oldest first. */
  events: z.array(JobEvent).max(100, "Keep it to 100 steps."),
});
export type ApplicationInput = z.infer<typeof ApplicationInput>;

export const Application = ApplicationInput.extend({ id: z.string() });
export type Application = z.infer<typeof Application>;
export const ApplicationList = z.array(Application);

export const CvInput = z.object({
  /** What makes this version different. */
  description: z
    .string()
    .trim()
    .min(1, "Say what makes this version different.")
    .max(200, "Keep it under 200 characters."),
  addedOn: DayKey,
  fileName: z.string().trim().min(1, "Choose the CV file first.").max(200),
  sizeBytes: z.number().int().min(0),
  /** Where the file is stored. */
  url: z.url("Upload the CV file first."),
});
export type CvInput = z.infer<typeof CvInput>;

export const Cv = CvInput.extend({
  id: z.string(),
  /** How many applications sent this version. It can't be removed while any did. */
  usedBy: z.number().int(),
});
export type Cv = z.infer<typeof Cv>;
export const CvList = z.array(Cv);

/** `draft` for a job not applied to yet; otherwise the latest step's outcome, or `sent` while nothing has happened. */
export const statusOf = (app: Application): Status =>
  app.isDraft ? "draft" : (app.events.at(-1)?.outcome ?? "sent");
