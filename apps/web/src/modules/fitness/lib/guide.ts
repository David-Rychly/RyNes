import { GUIDE_NAMES, type GuideSlug } from "@repo/shared/fitness";

/** The drawings of a move: start, middle and end. */
export const GUIDE_FRAMES = [1, 2, 3] as const;

/** Where one drawing of a move is served from (`apps/web/public/exercise-guide`). */
export const guideFrame = (slug: GuideSlug, frame: (typeof GUIDE_FRAMES)[number] = 1) =>
  `/exercise-guide/${slug}/frame-${frame}.svg`;

/** Every drawing, by name, for the exercise form's search. */
export const GUIDE_OPTIONS = (Object.entries(GUIDE_NAMES) as [GuideSlug, string][])
  .map(([value, label]) => ({ value, label }))
  .sort((a, b) => a.label.localeCompare(b.label, "en"));

export type GuideOption = (typeof GUIDE_OPTIONS)[number];
