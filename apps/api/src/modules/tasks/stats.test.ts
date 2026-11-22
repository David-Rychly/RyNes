import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { DailyCompletions } from "./repository";
import { addDays, computeStats, todayKey } from "./stats";

const DAVID = "d";
const ZARINA = "z";
const TODAY = "2026-11-22";

const row = (day: string, personId: string | null, count = 1, minutes = 30): DailyCompletions => ({
  day,
  personId,
  count,
  minutes,
});

describe("todayKey", () => {
  it("uses the Prague day, not UTC", () => {
    // 23:30 UTC on 21 Nov is 00:30 on 22 Nov in Prague (winter, UTC+1).
    assert.equal(todayKey(new Date("2026-11-21T23:30:00Z")), "2026-11-22");
  });
});

describe("addDays", () => {
  it("crosses month and year ends", () => {
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  });
});

describe("computeStats", () => {
  it("is all zeros with nothing done", () => {
    const stats = computeStats([], TODAY);
    assert.equal(stats.streak, 0);
    assert.equal(stats.doneToday, false);
    assert.equal(stats.weekDone, 0);
    assert.equal(stats.weekGoal, 7);
    assert.deepEqual(
      stats.days.map((d) => d.day),
      ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"],
    );
  });

  it("counts the streak up to today when today is done", () => {
    const rows = [row("2026-11-20", DAVID), row("2026-11-21", ZARINA), row(TODAY, DAVID)];
    const stats = computeStats(rows, TODAY);
    assert.equal(stats.streak, 3);
    assert.equal(stats.doneToday, true);
  });

  it("keeps yesterday's streak while today is still open", () => {
    const rows = [row("2026-11-19", DAVID), row("2026-11-20", DAVID), row("2026-11-21", DAVID)];
    assert.equal(computeStats(rows, TODAY).streak, 3);
  });

  it("breaks on a missed day", () => {
    const rows = [row("2026-11-18", DAVID), row("2026-11-20", DAVID), row("2026-11-21", DAVID)];
    assert.equal(computeStats(rows, TODAY).streak, 2);
  });

  it("counts only one person's completions for that person", () => {
    const rows = [row("2026-11-21", ZARINA), row(TODAY, DAVID, 2, 50), row("2026-11-20", DAVID)];
    const david = computeStats(rows, TODAY, DAVID);
    assert.equal(david.streak, 1);
    assert.equal(david.weekDone, 3);
    assert.equal(david.weekMinutes, 80);
    const zarina = computeStats(rows, TODAY, ZARINA);
    assert.equal(zarina.streak, 1);
    assert.equal(zarina.doneToday, false);
  });

  it("counts completions by removed accounts for the household only", () => {
    const rows = [row(TODAY, null)];
    assert.equal(computeStats(rows, TODAY).weekDone, 1);
    assert.equal(computeStats(rows, TODAY, DAVID).weekDone, 0);
  });

  it("adds up the last 7 days only", () => {
    const rows = [row("2026-11-15", DAVID, 4, 100), row("2026-11-16", DAVID, 2, 40), row(TODAY, ZARINA, 1, 15)];
    const stats = computeStats(rows, TODAY);
    assert.equal(stats.weekDone, 3);
    assert.equal(stats.weekMinutes, 55);
    assert.equal(stats.days[0]!.done, 2);
  });
});
