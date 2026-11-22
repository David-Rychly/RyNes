import "server-only";
import { TaskList, TaskPersonList, TaskStats } from "@repo/shared/tasks";
import { apiFetch } from "@/lib/api";

async function get(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/tasks${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** Every task, open and done. */
export const fetchTasks = async () => TaskList.parse(await get("/items"));

/** Who tasks can be given to. */
export const fetchTaskPeople = async () => TaskPersonList.parse(await get("/people"));

/** Streak and last-7-days numbers for the household and each person. */
export const fetchTaskStats = async () => TaskStats.parse(await get("/stats"));
