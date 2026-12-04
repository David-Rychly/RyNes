import type { CSSProperties } from "react";
import type { GuideSlug } from "@repo/shared/fitness";
import { GUIDE_FRAMES, guideFrame } from "../lib";

const link = "underline underline-offset-2 hover:text-foreground";

/** One rep: start, middle, end and back through the middle. */
const FLIP = [1, 2, 3, 2] as const;

/**
 * The drawings of a move, played as a loop, with the credit their licence asks for. People who ask for less motion
 * see the frames side by side instead.
 */
export function GuideFrames({ slug, name }: { slug: GuideSlug; name: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="grid place-items-center rounded-lg border bg-surface-side p-2 motion-reduce:hidden">
        <div
          className="guide-flip grid w-full max-w-64"
          role="img"
          aria-label={`${name}, how the move goes`}
        >
          {FLIP.map((frame, step) => (
            // Static SVGs drawn in white for the dark theme; next/image adds nothing for them.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={step}
              src={guideFrame(slug, frame)}
              alt=""
              width={512}
              height={512}
              style={{ "--step": step } as CSSProperties}
              className="col-start-1 row-start-1 aspect-square h-auto w-full"
            />
          ))}
        </div>
      </div>
      <ol className="grid grid-cols-3 gap-2 motion-safe:hidden">
        {GUIDE_FRAMES.map((frame) => (
          <li key={frame} className="rounded-lg border bg-surface-side p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={guideFrame(slug, frame)}
              alt={`${name}, step ${frame} of ${GUIDE_FRAMES.length}`}
              width={512}
              height={512}
              loading="lazy"
              className="aspect-square h-auto w-full"
            />
          </li>
        ))}
      </ol>
      <figcaption className="type-small text-subtle">
        Drawings from{" "}
        <a
          href="https://github.com/bryllim/workout-guide"
          target="_blank"
          rel="noreferrer"
          className={link}
        >
          Workout Guide
        </a>{" "}
        and{" "}
        <a
          href="https://github.com/everkinetic/data"
          target="_blank"
          rel="noreferrer"
          className={link}
        >
          Everkinetic
        </a>
        ,{" "}
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          target="_blank"
          rel="noreferrer"
          className={link}
        >
          CC BY-SA 4.0
        </a>
      </figcaption>
    </figure>
  );
}
