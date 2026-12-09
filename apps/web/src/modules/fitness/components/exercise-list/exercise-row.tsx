import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { BODY_PART_LABEL, EQUIPMENT_LABEL } from "../../constants";
import { GuideThumb } from "../guide-thumb";

/** One exercise: its drawing, name, equipment and the other muscles it works, linking to its page. */
export function ExerciseRow({ exercise }: { exercise: Exercise }) {
  const also = exercise.alsoWorks.map((p) => BODY_PART_LABEL[p].toLowerCase());
  const meta = [
    EQUIPMENT_LABEL[exercise.equipment],
    ...(also.length ? [`${also.join(", ")} too`] : []),
  ];

  return (
    <li className="border-t first:border-t-0">
      <Link
        href={`/fitness/exercises/${exercise.id}`}
        className="-mx-2 flex items-center gap-3 rounded-md px-2 py-row outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <GuideThumb slug={exercise.guide} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{exercise.name}</span>
          <span className="type-small text-muted-foreground">{meta.join(", ")}</span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
        />
      </Link>
    </li>
  );
}
