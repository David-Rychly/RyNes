import type { BodyPart, Exercise } from "@repo/shared/fitness";
import { AREAS, BODY_PARTS, EQUIPMENT_LABEL } from "../constants";

/** Lower case without accents, so "Trx" finds "TRX" and "presse" finds "Pressé". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Exercises in the area (null: all) whose name, movement or equipment has every word of the query. */
export function filterExercises(
  exercises: Exercise[],
  areaId: string | null,
  query: string,
): Exercise[] {
  const parts = AREAS.find((a) => a.id === areaId)?.parts;
  const words = fold(query).split(/\s+/).filter(Boolean);
  return exercises.filter((e) => {
    if (parts && !parts.includes(e.bodyPart)) return false;
    const text = fold(`${e.name} ${e.movement} ${EQUIPMENT_LABEL[e.equipment]}`);
    return words.every((w) => text.includes(w));
  });
}

/** Exercises grouped by body part, in body part order, empty groups left out. */
export function groupByBodyPart(
  exercises: Exercise[],
): { bodyPart: BodyPart; exercises: Exercise[] }[] {
  return BODY_PARTS.map((bodyPart) => ({
    bodyPart,
    exercises: exercises.filter((e) => e.bodyPart === bodyPart),
  })).filter((g) => g.exercises.length > 0);
}

/** The same move with other equipment, for switching in a workout. */
export const variantsOf = (exercise: Exercise, all: Exercise[]): Exercise[] =>
  all.filter((e) => e.id !== exercise.id && e.movement === exercise.movement);

/** Every movement on the list, for the form's suggestions. */
export const movementsOf = (all: Exercise[]): string[] =>
  [...new Set(all.map((e) => e.movement))].sort((a, b) => a.localeCompare(b));
