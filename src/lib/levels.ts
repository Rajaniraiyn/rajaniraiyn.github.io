// Contribution levels on our own scale. GitHub's quartiles put almost every active day in level 1
// and let one outlier set the rest; a log scale over the shown range keeps light days apart and
// saves the top steps for genuinely heavy days.

/** How each level feels, from no contributions to the busiest days. */
export const MOODS = [
  "😴 Sleepy",
  "🛋️ Lazy",
  "🚶 Easy",
  "🏃 Active",
  "🧑‍💻 Busy",
  "🔥 Intense",
  "🤩 Crazy",
] as const;

/** Steps above zero; level 0 is a day with no contributions. */
export const STEPS = 6;

/** The level (0 to STEPS) of each count, on a log scale up to the range's maximum. */
export function levels(counts: readonly number[]) {
  const top = Math.log1p(Math.max(...counts, 1));
  return counts.map((count) =>
    count > 0 ? Math.max(1, Math.ceil((STEPS * Math.log1p(count)) / top)) : 0,
  );
}

/** The smallest count at each level, for the legend: [0, 1, …]. */
export function thresholds(counts: readonly number[]) {
  const top = Math.log1p(Math.max(...counts, 1));
  return Array.from({ length: STEPS + 1 }, (_, level) =>
    level === 0
      ? 0
      : Math.max(1, Math.floor(Math.expm1(((level - 1) * top) / STEPS)) + 1),
  );
}
