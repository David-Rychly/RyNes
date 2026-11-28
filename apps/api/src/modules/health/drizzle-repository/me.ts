import { and, asc, eq } from "drizzle-orm";
import { getDb } from "../../../core/db";
import type { MeRepository } from "../repository";
import { healthProfiles, healthWeights } from "../schema";

export const drizzleMeRepository: MeRepository = {
  async profile(userId) {
    const [row] = await getDb()
      .select()
      .from(healthProfiles)
      .where(eq(healthProfiles.userId, userId));
    if (!row) return undefined;
    const { sex, birthYear, heightCm, activity, targetKg, dailyKcal, fastDay } = row;
    return { sex, birthYear, heightCm, activity, targetKg, dailyKcal, fastDay };
  },

  async saveProfile(userId, profile) {
    const values = { ...profile, userId, updatedAt: new Date() };
    await getDb()
      .insert(healthProfiles)
      .values(values)
      .onConflictDoUpdate({ target: healthProfiles.userId, set: values });
  },

  async weights(userId) {
    return getDb()
      .select({ day: healthWeights.day, kg: healthWeights.kg })
      .from(healthWeights)
      .where(eq(healthWeights.userId, userId))
      .orderBy(asc(healthWeights.day));
  },

  async saveWeight(userId, { day, kg }) {
    await getDb()
      .insert(healthWeights)
      .values({ userId, day, kg })
      .onConflictDoUpdate({ target: [healthWeights.userId, healthWeights.day], set: { kg } });
  },

  async removeWeight(userId, day) {
    const removed = await getDb()
      .delete(healthWeights)
      .where(and(eq(healthWeights.userId, userId), eq(healthWeights.day, day)))
      .returning({ day: healthWeights.day });
    return removed.length > 0;
  },
};
