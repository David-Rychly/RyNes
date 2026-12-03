import { Fragment, type ReactNode } from "react";
import { Link2 } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { supersetGroups } from "../lib";

type Item = { key: string; name: string; supersetWithPrevious: boolean };

/**
 * Exercises in order, a superset drawn as one bracketed group. With `onLink`, a button between each two exercises
 * joins them into a superset or splits them; without it the group is only labelled.
 */
export function SupersetList<T extends Item>({
  items,
  render,
  onLink,
}: {
  items: T[];
  render: (item: T, i: number) => ReactNode;
  onLink?: (i: number, linked: boolean) => void;
}) {
  return supersetGroups(items).map(({ start, items: group }) => {
    const first = items[start]!;
    const link = (i: number) =>
      onLink && i > 0 ? (
        <LinkButton
          linked={items[i]!.supersetWithPrevious}
          above={items[i - 1]!.name}
          below={items[i]!.name}
          onChange={(linked) => onLink(i, linked)}
        />
      ) : null;
    if (group.length === 1)
      return (
        <Fragment key={first.key}>
          {link(start)}
          {render(first, start)}
        </Fragment>
      );
    return (
      <Fragment key={first.key}>
        {link(start)}
        <div
          role="group"
          aria-label={`Superset: ${group.map((g) => g.name).join(", ")}`}
          className="flex flex-col gap-stack border-l-2 border-primary-strong pl-3"
        >
          {onLink ? null : (
            <span className="type-small -mb-1 flex items-center gap-1 font-semibold text-primary-strong">
              <Link2 aria-hidden className="size-3.5" strokeWidth={1.75} />
              Superset
            </span>
          )}
          {group.map((item, j) => (
            <Fragment key={item.key}>
              {j > 0 ? link(start + j) : null}
              {render(item, start + j)}
            </Fragment>
          ))}
        </div>
      </Fragment>
    );
  });
}

/** Joins two neighbouring exercises into a superset, or splits them. */
function LinkButton({
  linked,
  above,
  below,
  onChange,
}: {
  linked: boolean;
  above: string;
  below: string;
  onChange: (linked: boolean) => void;
}) {
  return (
    <div className="-my-2 flex justify-center">
      <button
        type="button"
        aria-pressed={linked}
        aria-label={`Superset ${below.toLowerCase()} with ${above.toLowerCase()}`}
        onClick={() => onChange(!linked)}
        className={cn(
          "type-small inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-ring",
          linked
            ? "bg-primary-soft text-primary-strong"
            : "text-subtle hover:bg-secondary hover:text-foreground",
        )}
      >
        <Link2 aria-hidden className="size-3.5" strokeWidth={1.75} />
        {linked ? "Superset" : "Make superset"}
      </button>
    </div>
  );
}
