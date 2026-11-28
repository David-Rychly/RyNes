import type {
  Dish,
  DishInput,
  MealSlot,
  PlannedMeal,
  Profile,
  WeightEntry,
} from "@repo/shared/health";

export type MealChoice = { day: string; slot: MealSlot; dishId: string };

export interface DishRepository {
  /** Dishes that can be planned (not removed), by name. */
  list(): Promise<Dish[]>;
  find(id: string): Promise<Dish | undefined>;
  create(input: DishInput, userId: string): Promise<Dish>;
  /** Undefined when there's no such dish. */
  update(id: string, input: DishInput): Promise<Dish | undefined>;
  /** Hides the dish and clears it from `fromDay` on. False when there's no such dish. */
  remove(id: string, fromDay: string): Promise<boolean>;
}

export interface MealRepository {
  /** Planned meals between two days, both included, removed dishes too. */
  list(from: string, to: string): Promise<PlannedMeal[]>;
  set(choice: MealChoice, userId: string): Promise<void>;
  clear(day: string, slot: MealSlot): Promise<void>;
  /** Adds meals without overwriting any. Returns how many were added. */
  add(choices: MealChoice[], userId: string): Promise<number>;
}

export interface MeRepository {
  profile(userId: string): Promise<Profile | undefined>;
  saveProfile(userId: string, profile: Profile): Promise<void>;
  /** Oldest first. */
  weights(userId: string): Promise<WeightEntry[]>;
  saveWeight(userId: string, entry: WeightEntry): Promise<void>;
  /** False when there's no weigh-in that day. */
  removeWeight(userId: string, day: string): Promise<boolean>;
}
