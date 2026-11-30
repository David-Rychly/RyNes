import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { TemplateSummary } from "@repo/shared/fitness";

/** First three exercise names, then how many more. */
const exerciseLine = (names: string[]) =>
  names.length > 3 ? `${names.slice(0, 3).join(", ")}, +${names.length - 3}` : names.join(", ");

/** One template: its name, first exercises and size, linking to it. `action` sits beside the link. */
export function TemplateRow({
  template,
  owner,
  action,
}: {
  template: TemplateSummary;
  /** Whose it is, for someone else's template. */
  owner?: string;
  action?: ReactNode;
}) {
  const count = template.exercises.length;
  const size = `${count} ${count === 1 ? "exercise" : "exercises"}, ${template.setCount} ${template.setCount === 1 ? "set" : "sets"}`;
  return (
    <li className="flex items-center gap-2 border-t first:border-t-0">
      <Link
        href={`/fitness/templates/${template.id}`}
        className="-mx-2 flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-row outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{template.name}</span>
          <span className="truncate type-small text-muted-foreground">
            {count ? exerciseLine(template.exercises) : "No exercises yet"}
          </span>
          <span className="type-small text-subtle">{owner ? `${owner}'s, ${size}` : size}</span>
        </span>
        {action ? null : (
          <ChevronRight
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
            strokeWidth={1.75}
          />
        )}
      </Link>
      {action}
    </li>
  );
}
