import type { TaskType } from "@repo/shared/tasks";
import { TYPE_LABEL, type ListFilter } from "../../lib";

type EmptyCopy = { title: string; description: string; done?: boolean };

const EMPTY: Record<ListFilter, EmptyCopy> = {
  open: { title: "All done", description: "Nothing left to do. Enjoy the evening.", done: true },
  done: {
    title: "Nothing finished yet",
    description: "Tick off a task and it lands here. The first one today keeps the streak going.",
  },
  all: { title: "No tasks yet", description: "Add the first thing that needs doing around the house." },
};

/** What the empty list says: no tasks at all, nothing of the chosen type, or nothing under the filter. */
export function emptyCopy(hasTasks: boolean, type: TaskType | "any", filter: ListFilter): EmptyCopy {
  if (!hasTasks) return EMPTY.all;
  if (type !== "any") {
    return {
      title: `No ${TYPE_LABEL[type].toLowerCase()} tasks here`,
      description: "Pick another type or add one with Add task.",
    };
  }
  return EMPTY[filter];
}
