// Example data for stories: a Sunday in late November.
import type { StreakStats, Task, TaskPerson, TaskStats } from "@repo/shared/tasks";

export const storyToday = "2026-11-22";

export const david: TaskPerson = { id: "p-david", name: "David" };
export const zarina: TaskPerson = { id: "p-zarina", name: "Zarina" };
export const people: TaskPerson[] = [david, zarina];

const base = {
  description: "",
  assigneeId: null,
  importance: "medium",
  difficulty: "medium",
  deadline: null,
  status: "todo",
  canDoNow: true,
  completedAt: null,
  completedById: null,
  createdAt: "2026-11-15T18:00:00Z",
} satisfies Partial<Task>;

export const tasks: Task[] = [
  {
    ...base,
    id: "t1",
    title: "Change to winter tyres",
    type: "car",
    description: "Book the garage or do it in the courtyard. Tyres are in the cellar.",
    assigneeId: david.id,
    minutes: 90,
    importance: "high",
    deadline: "2026-11-21",
  },
  {
    ...base,
    id: "t2",
    title: "Fix the dripping bathroom tap",
    type: "fix",
    description: "Probably just the washer. Spares are in the toolbox.",
    assigneeId: david.id,
    minutes: 30,
    importance: "high",
    deadline: "2026-11-24",
  },
  {
    ...base,
    id: "t3",
    title: "Order Christmas presents",
    type: "shopping",
    description: "The list is in the shared note. Order early so it arrives in time.",
    assigneeId: zarina.id,
    minutes: 60,
    importance: "high",
    difficulty: "easy",
    deadline: "2026-12-01",
    status: "doing",
  },
  {
    ...base,
    id: "t4",
    title: "Clean out the fridge",
    type: "kitchen",
    description: "Old jars out, wipe the shelves.",
    minutes: 40,
    difficulty: "easy",
    deadline: "2026-11-26",
  },
  {
    ...base,
    id: "t5",
    title: "Sort winter clothes",
    type: "clean",
    description: "Summer things go into the boxes on the wardrobe.",
    assigneeId: zarina.id,
    minutes: 60,
    difficulty: "easy",
    deadline: "2026-11-28",
  },
  {
    ...base,
    id: "t6",
    title: "Descale the kettle",
    type: "kitchen",
    description: "Citric acid, then boil twice with clean water.",
    minutes: 15,
    importance: "low",
    difficulty: "easy",
  },
  {
    ...base,
    id: "t7",
    title: "Put up the hallway shelf",
    type: "fix",
    description: "Waiting for the right wall plugs.",
    assigneeId: david.id,
    minutes: 60,
    importance: "low",
    difficulty: "hard",
    canDoNow: false,
  },
  {
    ...base,
    id: "t8",
    title: "Clear the balcony",
    type: "clean",
    description: "Plant pots and the old chairs. Better in spring.",
    minutes: 45,
    importance: "low",
    canDoNow: false,
  },
  {
    ...base,
    id: "t9",
    title: "Vacuum the car",
    type: "car",
    assigneeId: david.id,
    minutes: 30,
    difficulty: "easy",
    status: "done",
    completedAt: "2026-11-21T15:20:00Z",
    completedById: david.id,
  },
  {
    ...base,
    id: "t10",
    title: "Bleed the radiators",
    type: "fix",
    description: "The key is in the kitchen drawer.",
    assigneeId: david.id,
    minutes: 20,
    difficulty: "easy",
    status: "done",
    completedAt: "2026-11-20T17:45:00Z",
    completedById: david.id,
  },
];

export const doneTasks = tasks.filter((t) => t.status === "done");

const week = (done: number[]) =>
  ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", storyToday].map((day, i) => ({
    day,
    done: done[i]!,
  }));

/** Four days in a row, nothing yet today. */
export const householdStats: StreakStats = {
  streak: 4,
  doneToday: false,
  days: week([1, 0, 2, 1, 1, 1, 0]),
  weekDone: 6,
  weekGoal: 7,
  weekMinutes: 230,
};

export const doneTodayStats: StreakStats = {
  ...householdStats,
  streak: 5,
  doneToday: true,
  days: week([1, 0, 2, 1, 1, 1, 2]),
  weekDone: 8,
  weekMinutes: 290,
};

export const noStreakStats: StreakStats = {
  streak: 0,
  doneToday: false,
  days: week([0, 0, 0, 0, 0, 0, 0]),
  weekDone: 0,
  weekGoal: 7,
  weekMinutes: 0,
};

export const stats: TaskStats = {
  household: householdStats,
  byPerson: {
    [david.id]: {
      streak: 3,
      doneToday: false,
      days: week([1, 0, 1, 0, 1, 1, 0]),
      weekDone: 4,
      weekGoal: 7,
      weekMinutes: 140,
    },
    [zarina.id]: {
      streak: 0,
      doneToday: false,
      days: week([0, 0, 1, 1, 0, 0, 0]),
      weekDone: 2,
      weekGoal: 7,
      weekMinutes: 90,
    },
  },
};
