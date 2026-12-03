import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@repo/ui/lib/utils";
import { SECTIONS } from "../constants";

/** The module's pages as tabs, with the page's main action on the right. */
export function SectionNav({ current, action }: { current: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b">
      <nav aria-label="Job search pages" className="-mb-px flex flex-wrap gap-1">
        {SECTIONS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center border-b-2 px-3.5 font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              href === current
                ? "border-primary-strong text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      {action ? <div className="pb-2">{action}</div> : null}
    </div>
  );
}
