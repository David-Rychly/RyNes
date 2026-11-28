import { z } from "zod";

/** A calendar day in Prague, `YYYY-MM-DD`. */
export const DayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");
