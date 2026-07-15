const pacificDateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Los_Angeles",
  year: "numeric",
});

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;

export function getPacificBusinessDateKey(date = new Date()): string {
  const parts = pacificDateFormatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Unable to resolve the Pacific business date.");
  }

  return `${year}-${month}-${day}`;
}

export function isDateKeyOnOrAfter(
  dateKey: string,
  comparisonDateKey: string,
): boolean {
  if (!dateKeyPattern.test(dateKey) || !dateKeyPattern.test(comparisonDateKey)) {
    return false;
  }

  return dateKey >= comparisonDateKey;
}

export function isUpcomingPacificDate(
  dateKey: string,
  now = new Date(),
): boolean {
  return isDateKeyOnOrAfter(dateKey, getPacificBusinessDateKey(now));
}
