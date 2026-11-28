import {
  drizzleDishRepository,
  drizzleMealRepository,
  drizzleMeRepository,
} from "../drizzle-repository";
import { createDishesService } from "./dishes";
import { createMeService } from "./me";
import { createMealsService } from "./meals";

export { HealthError } from "./errors";

export const dishesService = createDishesService(drizzleDishRepository);
export const mealsService = createMealsService(
  drizzleMealRepository,
  drizzleDishRepository,
  drizzleMeRepository,
);
export const meService = createMeService(drizzleMeRepository);
