import type { Task, TaskPerson } from "@repo/shared/tasks";
import { pickReasons, type PickMode } from "../../lib";

/** The picked task and why, "nothing fits", or what the mode does before the first pick. */
export function PickerSuggestion({
  picked,
  nothingFits,
  mode,
  today,
  people,
}: {
  picked: Task | null;
  nothingFits: boolean;
  mode: PickMode;
  today: string;
  people: TaskPerson[];
}) {
  return (
    <div aria-live="polite" className="flex min-h-40 flex-1 flex-col justify-center gap-3 rounded-md bg-secondary p-5">
      {picked ? (
        <>
          <span className="type-label text-muted-foreground">Try this one</span>
          <h3 className="type-h2">{picked.title}</h3>
          {picked.description ? <p className="text-muted-foreground">{picked.description}</p> : null}
          <ul aria-label="Why this one" className="flex flex-wrap gap-2">
            {pickReasons(picked, mode, today, people).map((r) => (
              <li key={r} className="type-small rounded-sm bg-surface-3 px-2.5 py-1">
                {r}
              </li>
            ))}
          </ul>
        </>
      ) : nothingFits ? (
        <p className="text-muted-foreground">Nothing fits right now. Try Anyone, another type or a bit more time.</p>
      ) : (
        <p className="text-muted-foreground">
          {mode === "smart"
            ? "Smart leans towards tasks that matter, are due soon and are easy to start. You just do it."
            : "Random is a coin toss between everything that can be done now."}
        </p>
      )}
    </div>
  );
}
