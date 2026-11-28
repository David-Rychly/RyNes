import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SUBPAGES } from "../constants";

/** The way into each of the module's subpages. */
export function SubpageLinks() {
  return (
    <nav aria-label="Health pages">
      <ul className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-3">
        {SUBPAGES.map(({ href, name, summary, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center gap-3 rounded-lg border bg-surface-side p-card transition-colors outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Icon
                aria-hidden
                className="size-6 shrink-0 text-muted-foreground"
                strokeWidth={1.75}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="type-h3">{name}</span>
                <span className="type-small text-muted-foreground">{summary}</span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground"
                strokeWidth={1.75}
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
