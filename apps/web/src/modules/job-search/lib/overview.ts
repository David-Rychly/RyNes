import type { Application, Cv, Outcome, Status } from "@repo/shared/job-search";
import { formatDate, percent, plural } from "./format";
import {
  daysSince,
  isInPlay,
  lastActivity,
  lastEvent,
  NUDGE_DAYS,
  silenceOf,
  statusOf,
} from "./status";

export type Nudge = { app: Application; line: string; quietDays: number; ghosted: boolean };
export type NewsItem = {
  appId: string;
  company: string;
  description: string;
  day: string;
  outcome: Outcome;
};
export type Breakdown = { label: string; line: string };

export type SentStatus = Exclude<Status, "draft">;
const STATUSES: SentStatus[] = ["sent", "waiting", "offer", "denied", "withdrawn"];

/** Sent, still in play and quiet for two weeks or more, the quietest first. Drafts need no follow-up. */
export function nudges(apps: Application[], today: string): Nudge[] {
  return apps
    .filter(
      (app) =>
        !app.isDraft &&
        isInPlay(app, today) &&
        daysSince(lastActivity(app), today) >= NUDGE_DAYS,
    )
    .map((app) => {
      const last = lastEvent(app);
      const line = last
        ? `Last: ${last.description.toLowerCase()}, ${formatDate(last.day, today)}`
        : `Applied ${formatDate(app.appliedOn, today)}${app.source ? ` via ${app.source}` : ""}, no reply yet`;
      const ghosted = silenceOf(app, today)?.kind === "ghosted";
      return { app, line, quietDays: daysSince(lastActivity(app), today), ghosted };
    })
    .sort((a, b) => b.quietDays - a.quietDays);
}

/** The newest steps across every application. */
export function news(apps: Application[], limit = 6): NewsItem[] {
  return apps
    .flatMap((app) => app.events.map((e) => ({ appId: app.id, company: app.company, ...e })))
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, limit);
}

export function stats(apps: Application[], today: string) {
  const replied = apps.filter((a) => a.events.length > 0).length;
  return {
    inPlay: apps.filter((a) => isInPlay(a, today)).length,
    sentLast30: apps.filter((a) => daysSince(a.appliedOn, today) <= 30).length,
    replyRate: percent(replied, apps.length),
    offers: apps.filter((a) => statusOf(a) === "offer").length,
  };
}

/** How many applications are at each status. */
export const pipeline = (apps: Application[]) =>
  STATUSES.map((status) => ({ status, count: apps.filter((a) => statusOf(a) === status).length }));

export function silentCounts(apps: Application[], today: string) {
  const kinds = apps.map((a) => silenceOf(a, today)?.kind);
  return {
    ghosted: kinds.filter((k) => k === "ghosted").length,
    ignored: kinds.filter((k) => k === "ignored").length,
  };
}

const replyLine = (group: Application[]) =>
  `${group.length} sent, ${percent(group.filter((a) => a.events.length > 0).length, group.length)}% got a reply`;

/** Reply rate per source, the most used first. */
export function bySource(apps: Application[]): Breakdown[] {
  const groups = Map.groupBy(apps, (a) => a.source || "Unknown");
  return [...groups.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([label, group]) => ({ label, line: replyLine(group) }));
}

/** Reply rate per CV version. */
export const byCv = (apps: Application[], cvs: Cv[]): Breakdown[] =>
  cvs.map((cv) => {
    const group = apps.filter((a) => a.cvId === cv.id);
    return {
      label: cv.description,
      line: group.length ? replyLine(group) : `${plural(0, "application")} yet`,
    };
  });
