import {
  drizzleExerciseRepository,
  drizzleTemplateRepository,
  drizzleWorkoutRepository,
} from "../drizzle-repository";
import { createExercisesService } from "./exercises";
import { createHistoryService } from "./history";
import { createTemplatesService } from "./templates";
import { createWorkoutsService } from "./workouts";

export { FitnessError } from "./errors";

export const exercisesService = createExercisesService(drizzleExerciseRepository);
export const templatesService = createTemplatesService(
  drizzleTemplateRepository,
  drizzleExerciseRepository,
);
export const workoutsService = createWorkoutsService(
  drizzleWorkoutRepository,
  drizzleExerciseRepository,
  drizzleTemplateRepository,
);
export const historyService = createHistoryService(
  drizzleWorkoutRepository,
  drizzleExerciseRepository,
);
