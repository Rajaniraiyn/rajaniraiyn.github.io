// Dates in the data are ISO strings: a month (`2024-06`) or a day (`2024-06-15`), or "Present".
const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Jun 2024" for a month or day, "Present" as is. Read as UTC, so it's the same everywhere. */
export function formatDate(value: string) {
  if (!value || value === "Present") return "Present";
  const iso = /^\d{4}-\d{2}$/.test(value.trim()) ? `${value.trim()}-01` : value;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? value : monthYear.format(date);
}
