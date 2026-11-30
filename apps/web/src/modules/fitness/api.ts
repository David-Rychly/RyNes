import "server-only";
import { ExerciseList, Template, TemplateSummaryList } from "@repo/shared/fitness";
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
