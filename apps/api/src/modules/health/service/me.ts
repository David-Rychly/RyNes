import type { MyHealth, ProfileInput } from "@repo/shared/health";
import { todayKey } from "../../../core/days";
import type { MeRepository } from "../repository";
import { HealthError } from "./errors";
import { computeTargets, suggestedKcal } from "./targets";

/** The signed-in person's own numbers. Every method takes their id; there's no way to ask for anyone else's. */
export function createMeService(repo: MeRepository) {
  return {
    async get(userId: string, now = new Date()): Promise<MyHealth> {
      const [profile = null, weights] = await Promise.all([
        repo.profile(userId),
        repo.weights(userId),
      ]);
      const latest = weights.at(-1);
      const targets = profile && latest ? computeTargets(profile, latest.kg, todayKey(now)) : null;
      return { profile, weights, targets };
    },

    async saveProfile(userId: string, input: ProfileInput, now = new Date()): Promise<void> {
      const today = todayKey(now);
      const { currentKg, dailyKcal, ...body } = input;
      const kg = currentKg ?? (await repo.weights(userId)).at(-1)?.kg;
      if (kg === undefined) throw new HealthError(400, "Add your current weight.");
      await repo.saveProfile(userId, {
        ...body,
        dailyKcal: dailyKcal ?? suggestedKcal(body, kg, today),
      });
      if (currentKg !== null) await repo.saveWeight(userId, { day: today, kg: currentKg });
    },

    async saveWeight(userId: string, day: string, kg: number, now = new Date()): Promise<void> {
      if (day > todayKey(now)) throw new HealthError(400, "That day hasn't happened yet.");
      await repo.saveWeight(userId, { day, kg });
    },

    async removeWeight(userId: string, day: string): Promise<void> {
      if (!(await repo.removeWeight(userId, day)))
        throw new HealthError(404, "That weigh-in is already gone.");
    },
  };
}
