import "server-only";
import { cache } from "react";
import { Application, ApplicationList, CvList } from "@repo/shared/job-search";
import { apiFetch } from "@/lib/api";

/** The response body, or null on 404. */
async function find(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/job-search${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function get(path: string): Promise<unknown> {
  const body = await find(path);
  if (body === null) throw new Error("API error 404");
  return body;
}

/** Every application of the signed-in person, newest first. Asked once per page. */
export const fetchApplications = cache(async () => ApplicationList.parse(await get("/applications")));

/** One application, or null when it isn't there (or isn't the person's). */
export async function fetchApplication(id: string): Promise<Application | null> {
  const body = await find(`/applications/${encodeURIComponent(id)}`);
  return body === null ? null : Application.parse(body);
}

/** The person's CV versions, newest first. Asked once per page. */
export const fetchCvs = cache(async () => CvList.parse(await get("/cvs")));
