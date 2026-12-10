import type { Application, JobEvent, Status } from "@repo/shared/job-search";
import { daysUntil } from "@/lib/days";

/** After this many quiet days an application counts as ghosted or ignored. */
export const SILENT_DAYS = 20;
/** After this many quiet days an application still in play needs a follow-up. */
export const NUDGE_DAYS = 14;

/** The latest step (events are kept oldest first), or null before anything happened. */
export const lastEvent = (app: Application): JobEvent | null => app.events.at(-1) ?? null;

/** `draft` for a job not applied to yet; otherwise the latest step's outcome, or `sent` while nothing has happened. */
export const statusOf = (app: Application): Status => {
  if (app.isDraft) {
    return "draft";
  }
  return lastEvent(app)?.outcome ?? "sent";
};

/** Sent or waiting: nobody has said yes or no yet. */
export const isInPlay = (app: Application) => {
  const status = statusOf(app);
  return status === "sent" || status === "waiting";
};

/** The day anything last happened: the latest step, or the day of applying. */
export const lastActivity = (app: Application): string => {
  const last = lastEvent(app);
  return last && last.day > app.appliedOn ? last.day : app.appliedOn;
};

/** Whole days since `day`. */
export const daysSince = (day: string, today: string) => -daysUntil(day, today);

export type Silence = { kind: "ghosted" | "ignored"; days: number; hint: string };

/**
 * `ignored`: nobody answered in over 20 days since applying. `ghosted`: they answered once, then went quiet for
 * over 20 days while it was still waiting.
 */
export function silenceOf(app: Application, today: string): Silence | null {
  const status = statusOf(app);
  const last = lastEvent(app);
  if (status === "sent") {
    const days = daysSince(app.appliedOn, today);
    if (days > SILENT_DAYS)
      return { kind: "ignored", days, hint: `No reply in ${days} days since you applied.` };
  }
  if (status === "waiting" && last) {
    const days = daysSince(last.day, today);
    const after = last.description.toLowerCase();
    if (days > SILENT_DAYS)
      return {
        kind: "ghosted",
        days,
        hint: `They stopped replying ${days} days ago, after: ${after}.`,
      };
  }
  return null;
}
