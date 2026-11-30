import { drizzleExerciseRepository } from "../drizzle-repository";
import { createExercisesService } from "./exercises";

export { FitnessError } from "./errors";

export const exercisesService = createExercisesService(drizzleExerciseRepository);
