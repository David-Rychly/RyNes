import {
  volumeKg,
  type Exercise,
  type ExerciseSession,
  type WorkoutDetail,
  type WorkoutOverview,
  type WorkoutPage,
} from "@repo/shared/fitness";
import { addDays, todayKey } from "../../../core/days";
import type { ExerciseRepository, WorkoutRepository, WorkoutRow } from "../repository";
import { FitnessError } from "./errors";
import { minutesOf, recordsOf, summarize } from "./summaries";

export const PAGE_SIZE = 20;
const NO_WORKOUT = "That workout isn't there any more.";

/** 0 for Monday. */
const weekdayIndexOf = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

export function createHistoryService(workouts: WorkoutRepository, exercises: ExerciseRepository) {
  /** Everything the person has done, and the exercises in it, removed ones too. */
  async function everything(userId: string) {
    const done = await workouts.done(userId);
    const ids = [...new Set(done.map((d) => d.exerciseId))];
    const known = new Map(
      (await exercises.findMany(ids)).map((e) => [e.id, e] as [string, Exercise]),
    );
    return { done, known };
  }

  /** The workout, when it's the person's own. Someone else's is as good as missing. */
  async function own(id: string, userId: string): Promise<WorkoutRow> {
    const workout = await workouts.find(id);
    if (workout?.userId !== userId) throw new FitnessError(404, NO_WORKOUT);
    return workout;
  }

  return {
    async page(userId: string, before?: string): Promise<WorkoutPage> {
      const [rows, { done, known }] = await Promise.all([
        workouts.list(userId, { before, limit: PAGE_SIZE + 1 }),
        everything(userId),
      ]);
      const shown = rows.slice(0, PAGE_SIZE);
      const next = rows.length > PAGE_SIZE ? shown.at(-1)!.finishedAt : null;
      return { workouts: summarize(shown, done, known), next };
    },

    /** This week from Monday in Prague, and the last three workouts. */
    async overview(userId: string, now: Date): Promise<WorkoutOverview> {
      const today = todayKey(now);
      const monday = addDays(today, -weekdayIndexOf(today));
      // A day early covers every time zone offset; the Prague day decides.
      const after = `${addDays(monday, -1)}T00:00:00Z`;
      const [recent, maybeWeek, { done, known }] = await Promise.all([
        workouts.list(userId, { limit: 3 }),
        workouts.list(userId, { after, limit: 100 }),
        everything(userId),
      ]);
      const week = maybeWeek.filter((w) => todayKey(new Date(w.finishedAt)) >= monday);
      const ids = new Set(week.map((w) => w.id));
      return {
        week: {
          workouts: week.length,
          minutes: week.reduce((n, w) => n + minutesOf(w), 0),
          volumeKg: volumeKg(done.filter((d) => ids.has(d.workoutId)).flatMap((d) => d.sets)),
        },
        recent: summarize(recent, done, known),
      };
    },

    async find(id: string, userId: string): Promise<WorkoutDetail> {
      const [{ startedAt, finishedAt, name, note }, { done, known }] = await Promise.all([
        own(id, userId),
        everything(userId),
      ]);
      const records = recordsOf(done, known);
      const exercisesDone = done.flatMap((d, i) => {
        const exercise = known.get(d.exerciseId);
        return d.workoutId === id && exercise
          ? [
              {
                exercise,
                supersetWithPrevious: d.supersetWithPrevious,
                sets: d.sets,
                records: records[i]!,
              },
            ]
          : [];
      });
      return { id, name, note, startedAt, finishedAt, exercises: exercisesDone };
    },

    async remove(id: string, userId: string): Promise<void> {
      await own(id, userId);
      await workouts.remove(id);
    },

    /** Every time the person did this exercise, oldest first. */
    async exercise(exerciseId: string, userId: string): Promise<ExerciseSession[]> {
      const done = await workouts.done(userId, exerciseId);
      return done.map(({ workoutId, workoutName, finishedAt, sets }) => ({
        workoutId,
        workoutName,
        finishedAt,
        sets,
      }));
    },
  };
}
