import "server-only";
import {
  ExerciseList,
  LastSetsList,
  Template,
  TemplateSummaryList,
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

/** One template with its exercises, or null when it isn't there. */
export async function fetchTemplate(id: string): Promise<Template | null> {
  const res = await apiFetch(`/api/fitness/templates/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return Template.parse(await res.json());
}

/** For every exercise the person has done, last time's sets, by exercise id. */
export async function fetchLastSets(): Promise<Record<string, SetTarget[]>> {
  const list = LastSetsList.parse(await get("/workouts/last"));
  return Object.fromEntries(list.map((l) => [l.exerciseId, l.sets]));
}
