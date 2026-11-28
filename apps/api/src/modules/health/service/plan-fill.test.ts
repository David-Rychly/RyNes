import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MealSlot, Prep } from "@repo/shared/health";
import { addDays } from "../../../core/days";
import type { MealChoice } from "../repository";
import { planFill } from "./plan-fill";

const dish = (id: string, slot: MealSlot, prep: Prep = "quick", portions = 1) => ({
  id,
  slots: [slot],
  prep,
  portions,
});

const dishes = [
  dish("oats", "breakfast"),
  dish("eggs", "breakfast"),
  dish("chilli", "lunch", "batch", 3),
  dish("curry", "lunch", "batch", 3),
  dish("wrap", "lunch"),
  dish("soup", "dinner", "batch", 2),
  dish("omelette", "dinner"),
  dish("salad", "dinner"),
];

// Monday 30 November 2026 and the six days after it.
const week = Array.from({ length: 7 }, (_, i) => addDays("2026-11-30", i));

const column = (plan: MealChoice[], slot: MealSlot) =>
  week.map((day) => plan.find((m) => m.day === day && m.slot === slot)?.dishId ?? null);

describe("planFill", () => {
  const plan = planFill({ dishes, existing: [], days: week });

  it("fills every meal of the week", () => {
    assert.equal(plan.length, 21);
  });

  it("rotates breakfasts", () => {
    assert.deepEqual(column(plan, "breakfast"), [
      "oats",
      "eggs",
      "oats",
      "eggs",
      "oats",
      "eggs",
      "oats",
    ]);
  });

  it("repeats a cooked lunch for its portions", () => {
    assert.deepEqual(column(plan, "lunch"), [
      "chilli",
      "chilli",
      "chilli",
      "curry",
      "curry",
      "curry",
      "chilli",
    ]);
  });

  it("never starts a cooked dinner on a day that starts a cooked lunch", () => {
    // Lunch is cooked on days 0, 3 and 6. Soup on day 6 is what's left from day 5.
    assert.deepEqual(column(plan, "dinner"), [
      "omelette",
      "soup",
      "soup",
      "salad",
      "omelette",
      "soup",
      "soup",
    ]);
  });

  it("keeps what's already planned", () => {
    const existing: MealChoice[] = [{ day: week[0]!, slot: "lunch", dishId: "wrap" }];
    const added = planFill({ dishes, existing, days: week });
    assert.equal(added.length, 20);
    assert.ok(!added.some((m) => m.day === week[0] && m.slot === "lunch"));
  });

  it("continues leftovers from before the first day", () => {
    const existing: MealChoice[] = [{ day: addDays(week[0]!, -1), slot: "lunch", dishId: "curry" }];
    const lunch = column(planFill({ dishes, existing, days: week }), "lunch");
    assert.deepEqual(lunch.slice(0, 3), ["curry", "curry", "chilli"]);
  });

  it("leaves fast days empty and carries leftovers over them", () => {
    const tuesday = week[1]!;
    const added = planFill({
      dishes,
      existing: [],
      days: week,
      isFastDay: (day) => day === tuesday,
    });
    assert.equal(added.length, 18);
    assert.deepEqual(column(added, "lunch").slice(0, 5), [
      "chilli",
      null,
      "chilli",
      "chilli",
      "curry",
    ]);
  });

  it("does nothing without dishes", () => {
    assert.deepEqual(planFill({ dishes: [], existing: [], days: week }), []);
  });
});
