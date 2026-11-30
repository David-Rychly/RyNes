import type { Exercise } from "@repo/shared/fitness";

/** The exercise's own video, or a YouTube search for it when it has none. */
export const videoLink = (exercise: Pick<Exercise, "name" | "videoUrl">): string =>
  exercise.videoUrl ??
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} exercise how to`)}`;
