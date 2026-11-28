import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Profile } from "@repo/shared/health";
import { burnKcal, computeTargets, suggestedKcal } from "./targets";

const TODAY = "2026-11-28";

const profile: Profile = {
  sex: "male",
  birthYear: 1990,
  heightCm: 180,
  activity: "sitting",
  targetKg: 80,
  dailyKcal: 1800,
  fastDay: null,
};

describe("burnKcal", () => {
  it("is Mifflin-St Jeor times the activity factor", () => {
    // 10*90 + 6.25*180 - 5*36 + 5 = 1850; 1850 * 1.2 = 2220
    assert.equal(burnKcal(profile, 90, TODAY), 2220);
    assert.equal(burnKcal({ ...profile, activity: "active" }, 90, TODAY), 2868);
  });
});

describe("suggestedKcal", () => {
  it("takes 500 off and rounds to 50", () => {
    assert.equal(suggestedKcal(profile, 90, TODAY), 1700);
  });

  it("never goes under the floor", () => {
    assert.equal(suggestedKcal({ ...profile, sex: "female", heightCm: 150 }, 50, TODAY), 1200);
    assert.equal(suggestedKcal({ ...profile, heightCm: 150 }, 55, TODAY), 1500);
  });
});

describe("computeTargets", () => {
  it("splits the day over three meals", () => {
    assert.deepEqual(computeTargets({ ...profile, dailyKcal: 1700 }, 90, TODAY).perSlot, {
      breakfast: 460,
      lunch: 650,
      dinner: 600,
    });
  });

  it("estimates the pace halfway to the target", () => {
    // Halfway is 85 kg: burns 2160, so 360 a day short, 2520 a week, 0.33 kg.
    const targets = computeTargets(profile, 90, TODAY);
    assert.equal(targets.kgToGo, 10);
    assert.equal(targets.proteinG, 130);
    assert.equal(targets.weeklyKg, 0.33);
    assert.equal(targets.expectedBy, "2027-06-30");
  });

  it("gets there sooner with a fast day", () => {
    // Six days at 360 short and one at the whole 2160: 4320 a week, 0.56 kg.
    const targets = computeTargets({ ...profile, fastDay: 1 }, 90, TODAY);
    assert.equal(targets.weeklyKg, 0.56);
    assert.ok(targets.expectedBy! < "2027-06-30");
  });

  it("gives no date once the target is reached", () => {
    const targets = computeTargets(profile, 79, TODAY);
    assert.equal(targets.kgToGo, 0);
    assert.equal(targets.expectedBy, null);
  });

  it("gives no date when eating at least what's burned", () => {
    const targets = computeTargets({ ...profile, dailyKcal: 3000 }, 90, TODAY);
    assert.equal(targets.weeklyKg, 0);
    assert.equal(targets.expectedBy, null);
  });
});
