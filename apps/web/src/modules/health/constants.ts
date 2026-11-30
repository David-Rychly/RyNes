import { CalendarDays, Utensils } from "lucide-react";
import type { Subpage } from "@/components/subpage-links";
import type { Activity, MealSlot, Prep, Sex } from "@repo/shared/health";

export const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];
export const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

export const PREP_OPTIONS: Record<Prep, { label: string }> = {
  quick: { label: "Quick" },
  batch: { label: "Cook ahead" },
};

export const SEX_OPTIONS: Record<Sex, { label: string }> = {
  male: { label: "Male" },
  female: { label: "Female" },
};

export const ACTIVITY_LABEL: Record<Activity, string> = {
  sitting: "Mostly sitting",
  light: "Some movement",
  active: "Quite active",
};

/** In the order the contract counts them: 0 is Monday. */
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** The module's subpages, as the Health page links to them. */
export const SUBPAGES: Subpage[] = [
  {
    href: "/health/planner",
    name: "Meal planner",
    summary: "The next two weeks",
    icon: CalendarDays,
  },
  { href: "/health/dishes", name: "Dishes", summary: "Add, change or remove", icon: Utensils },
];

export const HABITS = [
  "Drink water or something unsweetened.",
  "Vegetables with lunch and dinner.",
  "Nothing between the three meals.",
  "Walk 7000 to 8000 steps a day.",
  "Strength training twice a week, if you can.",
  "Weigh in once a week, in the morning.",
];

export const FAST_RULES =
  "Water, plain tea and black coffee. Walk, but skip hard training. Eat normally the next day. If you feel faint, " +
  "confused or your heart races, eat: that's the right call.";

export const DOCTOR_NOTE =
  "Check with a doctor first if you take medication or have a health condition.";
