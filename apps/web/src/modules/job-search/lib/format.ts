// Day keys are read as UTC midnight, so the formats use UTC to show the same day back.
const dayMonth = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
const dayMonthYear = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "6 Oct", with the year when it isn't this year's: "28 Dec 2025". */
export function formatDate(key: string, today: string): string {
  const date = new Date(`${key}T00:00:00Z`);
  return (key.slice(0, 4) === today.slice(0, 4) ? dayMonth : dayMonthYear).format(date);
}

/** "1 day", "12 days". */
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** A whole percentage, 0 when there's nothing to count. */
export const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

/** "182 KB", "1.2 MB". */
export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** "jobs.cz" for "https://www.jobs.cz/rpd/123", or the link itself when it can't be read. */
export function hostOf(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}
