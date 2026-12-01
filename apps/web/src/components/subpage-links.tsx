import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

export type Subpage = { href: string; name: string; summary: string; icon: LucideIcon };

/** The way into each of a module's subpages, as tiles under its page header. */
export function SubpageLinks({ label, links }: { label: string; links: readonly Subpage[] }) {
  return (
    <nav aria-label={label}>
      <ul className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({ href, name, summary, icon: Icon }) => (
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
