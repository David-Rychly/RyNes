import type { CSSProperties } from "react";
import type { GuideSlug } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { guideFrame } from "../lib";

/** One rep: start, middle, end and back through the middle. */
const FLIP = [1, 2, 3, 2] as const;

const SIZE = { sm: "size-10", md: "size-14", lg: "size-16" } as const;

/**
 * A small square with the drawing of a move, playing it as a loop (the first frame alone for people who ask for
 * less motion). Decorative: the exercise name next to it says what it is. Without a drawing it keeps its space empty,
 * so rows line up.
 */
export function GuideThumb({
  slug,
  size = "sm",
  className,
}: {
  slug: GuideSlug | null;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md bg-surface-side p-0.5",
        SIZE[size],
        className,
      )}
    >
      {slug ? (
        <span className="guide-flip grid size-full">
          {FLIP.map((frame, step) => (
            // Static SVGs drawn in white for the dark theme; next/image adds nothing for them.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={step}
              src={guideFrame(slug, frame)}
              alt=""
              width={64}
              height={64}
              loading="lazy"
              style={{ "--step": step } as CSSProperties}
              className="col-start-1 row-start-1 size-full"
            />
          ))}
        </span>
      ) : null}
    </span>
  );
}
