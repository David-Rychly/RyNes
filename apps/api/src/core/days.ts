// en-CA formats as YYYY-MM-DD. Days are Prague days, whatever time zone the server runs in.
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" });

export const todayKey = (now: Date) => dayKeyFormat.format(now);

/** The day `n` days after `key` (negative goes back). */
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d! + n)).toISOString().slice(0, 10);
}
