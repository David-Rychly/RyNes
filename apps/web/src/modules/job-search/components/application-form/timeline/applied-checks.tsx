import type { ReactNode } from "react";
import { Check, Minus } from "lucide-react";

type Item = { done: boolean; yes: string; no: string; /** A button for changing it, after the text. */ action?: ReactNode };

/** What went with the application, as a short list: each one there or not, in words and with an icon. */
export function AppliedChecks({ items }: { items: Item[] }) {
  return (
    <ul className="type-small mt-2 flex flex-col gap-1.5">
      {items.map((item) => (
        <li key={item.yes} className="flex min-h-6 flex-wrap items-center gap-x-1.5 gap-y-1">
          {item.done ? (
            <Check aria-hidden className="size-3.5 shrink-0 text-success" strokeWidth={1.75} />
          ) : (
            <Minus aria-hidden className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          )}
          <span className={item.done ? undefined : "text-muted-foreground"}>{item.done ? item.yes : item.no}</span>
          {item.action}
        </li>
      ))}
    </ul>
  );
}
