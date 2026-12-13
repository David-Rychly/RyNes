/**
 * How many chips of these widths fit in one line of `available` pixels,
 * leaving room for the "+N" chip when not all of them fit. At least one.
 */
export function fitCount(
  widths: number[],
  { moreWidth, available, gap }: { moreWidth: number; available: number; gap: number },
): number {
  const total = widths.reduce((sum, width) => sum + width + gap, -gap);
  if (total <= available) return widths.length;
  let used = moreWidth;
  let count = 0;
  for (const width of widths) {
    if (used + gap + width > available) break;
    used += gap + width;
    count++;
  }
  return Math.max(1, count);
}
