import { drizzleExerciseRepository, drizzleTemplateRepository } from "../drizzle-repository";
import { createExercisesService } from "./exercises";
import { createTemplatesService } from "./templates";

export { FitnessError } from "./errors";

export const exercisesService = createExercisesService(drizzleExerciseRepository);
export const templatesService = createTemplatesService(
  drizzleTemplateRepository,
  drizzleExerciseRepository,
);
