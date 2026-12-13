import { z } from "zod";

/** A calendar day in Prague, `YYYY-MM-DD`. */
export const DayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");

// The time zone decides which day it is: Prague's, whatever time zone the code runs in (Vercel runs in UTC).
// The locale only decides how it's written: en-CA writes YYYY-MM-DD, the DayKey format (en-GB would give 13/12/2026).
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" });

/** Today in Prague, `YYYY-MM-DD`. */
export const todayKey = (now: Date) => dayKeyFormat.format(now);
