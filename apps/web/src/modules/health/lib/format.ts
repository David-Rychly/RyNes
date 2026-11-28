// No thousands separator: with tabular figures "1,700" reads as "1 , 700".
const wholeFormat = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 0,
  useGrouping: false,
});
const kgFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "1700 kcal". */
export const formatKcal = (kcal: number) => `${wholeFormat.format(kcal)} kcal`;
/** "89.6 kg". */
export const formatKg = (kg: number) => `${kgFormat.format(kg)} kg`;
/** "10 June 2027". */
export const formatLongDate = (day: string) => longDateFormat.format(new Date(`${day}T00:00:00Z`));

/** A typed number, with a comma or a point; 0 when it isn't one, so the range check explains. */
export const parseDecimal = (text: string) => Number(text.trim().replace(",", ".")) || 0;
