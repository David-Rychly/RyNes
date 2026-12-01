import "server-only";
import {
  ExerciseHistory,
  ExerciseList,
  LastSetsList,
  Template,
  TemplateSummaryList,
  WorkoutDetail,
  WorkoutOverview,
  WorkoutPage,
  type SetTarget,
} from "@repo/shared/fitness";
import { apiFetch } from "@/lib/api";

async function get(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/fitness${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** Every exercise on the family's list, by name. */
export const fetchExercises = async () => ExerciseList.parse(await get("/exercises"));

/** Everyone's templates, by owner then name. */
export const fetchTemplates = async () => TemplateSummaryList.parse(await get("/templates"));

/** The response body, or null on 404. */
async function find(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/fitness${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** One template with its exercises, or null when it isn't there. */
export async function fetchTemplate(id: string): Promise<Template | null> {
  const body = await find(`/templates/${encodeURIComponent(id)}`);
  return body === null ? null : Template.parse(body);
}

/** For every exercise the person has done, last time's sets, by exercise id. */
export async function fetchLastSets(): Promise<Record<string, SetTarget[]>> {
  const list = LastSetsList.parse(await get("/workouts/last"));
  return Object.fromEntries(list.map((l) => [l.exerciseId, l.sets]));
}

/** This week and the last few workouts, for the Fitness page. */
export const fetchOverview = async () => WorkoutOverview.parse(await get("/workouts/overview"));

/** A page of the person's workouts, newest first; `before` is the `next` of the page before. */
export const fetchWorkouts = async (before?: string) =>
  WorkoutPage.parse(
    await get(before ? `/workouts?before=${encodeURIComponent(before)}` : "/workouts"),
  );

/** One of the person's workouts, or null when it isn't there (or isn't theirs). */
export async function fetchWorkout(id: string): Promise<WorkoutDetail | null> {
  const body = await find(`/workouts/${encodeURIComponent(id)}`);
  return body === null ? null : WorkoutDetail.parse(body);
}

/** Every time the person did this exercise, oldest first. */
export const fetchExerciseHistory = async (id: string) =>
  ExerciseHistory.parse(await get(`/exercises/${encodeURIComponent(id)}/history`));
