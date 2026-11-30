import "server-only";
import { ExerciseList } from "@repo/shared/fitness";
import { apiFetch } from "@/lib/api";

async function get(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/fitness${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** Every exercise on the family's list, by name. */
export const fetchExercises = async () => ExerciseList.parse(await get("/exercises"));
