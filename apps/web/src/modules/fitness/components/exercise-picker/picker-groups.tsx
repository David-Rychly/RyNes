import { Check } from "lucide-react";
import type { BodyPart, Exercise } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { BODY_PART_LABEL, EQUIPMENT_LABEL } from "../../constants";
import { GuideThumb } from "../guide-thumb";

/** The exercises to pick from, by body part, each with its drawing; picked ones are ticked. */
export function PickerGroups({
  groups,
  picked,
  onToggle,
}: {
  groups: { bodyPart: BodyPart; exercises: Exercise[] }[];
  picked: string[];
  onToggle: (id: string) => void;
}) {
  if (groups.length === 0) {
    return (
      <p className="py-6 text-center text-muted-foreground">Nothing matches. Try another word.</p>
    );
  }
  return (
    <div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
      {groups.map((group) => (
        <section key={group.bodyPart} aria-label={BODY_PART_LABEL[group.bodyPart]} className="pb-3">
          <h3 className="type-label pt-2 pb-1 text-muted-foreground">
            {BODY_PART_LABEL[group.bodyPart]}
          </h3>
          <ul>
            {group.exercises.map((e) => {
              const on = picked.includes(e.id);
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(e.id)}
                    className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-md px-2 py-2 text-left outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <GuideThumb slug={e.guide} size="lg" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{e.name}</span>
                      <span className="type-small text-muted-foreground">
                        {EQUIPMENT_LABEL[e.equipment]}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-sm border",
                        on ? "border-primary bg-primary text-primary-foreground" : "border-input",
                      )}
                    >
                      {on ? <Check className="size-4" strokeWidth={2} /> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
