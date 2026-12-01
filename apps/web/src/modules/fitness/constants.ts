import { BookOpen, History } from "lucide-react";
import type { BodyPart, Equipment, Tracking } from "@repo/shared/fitness";
import type { Subpage } from "@/components/subpage-links";

export const BODY_PART_LABEL: Record<BodyPart, string> = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  core: "Core",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
  fullBody: "Full body",
  cardio: "Cardio",
};

/** Body parts in list order. */
export const BODY_PARTS = Object.keys(BODY_PART_LABEL) as BodyPart[];

/** The filter on the exercise list: a few areas, each covering one or more body parts. */
export const AREAS: { id: string; label: string; parts: BodyPart[] }[] = [
  { id: "chest", label: "Chest", parts: ["chest"] },
  { id: "back", label: "Back", parts: ["back"] },
  { id: "shoulders", label: "Shoulders", parts: ["shoulders"] },
  { id: "arms", label: "Arms", parts: ["biceps", "triceps", "forearms"] },
  { id: "legs", label: "Legs", parts: ["quads", "hamstrings", "glutes", "calves"] },
  { id: "core", label: "Core", parts: ["core"] },
  { id: "more", label: "Full body and cardio", parts: ["fullBody", "cardio"] },
];

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  machine: "Machine",
  cable: "Cable",
  barbell: "Barbell",
  dumbbell: "Dumbbells",
  kettlebell: "Kettlebell",
  bodyweight: "Bodyweight",
  trx: "TRX",
  band: "Band",
  other: "Other",
};

export const TRACKING_OPTIONS: Record<Tracking, { label: string }> = {
  weight: { label: "kg × reps" },
  bodyweight: { label: "Reps" },
  time: { label: "Time" },
};

/** What each way of tracking means, under the choice. */
export const TRACKING_HINT: Record<Tracking, string> = {
  weight: "Each set is a weight and reps. Dumbbells and kettlebells count per hand.",
  bodyweight: "Each set is reps, with extra kg when you add weight.",
  time: "Each set is a time, with extra kg when you carry weight.",
};

/** The module's subpages, as the Fitness page links to them. */
export const SUBPAGES: Subpage[] = [
  {
    href: "/fitness/exercises",
    name: "Exercises",
    summary: "How to do them, by body part",
    icon: BookOpen,
  },
  {
    href: "/fitness/workouts",
    name: "Workouts",
    summary: "Everything you've trained, with records",
    icon: History,
  },
];

/** Rest between sets the template editor offers, in seconds; 0 is no timer. */
export const REST_OPTIONS = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300];

/** The two numbers a set shows, by what the exercise tracks: field and heading for each. */
export const SET_FIELDS: Record<
  Tracking,
  [
    { field: "kg" | "reps" | "seconds"; label: string },
    { field: "kg" | "reps" | "seconds"; label: string },
  ]
> = {
  weight: [
    { field: "kg", label: "kg" },
    { field: "reps", label: "Reps" },
  ],
  bodyweight: [
    { field: "reps", label: "Reps" },
    { field: "kg", label: "+kg" },
  ],
  time: [
    { field: "seconds", label: "Seconds" },
    { field: "kg", label: "+kg" },
  ],
};
