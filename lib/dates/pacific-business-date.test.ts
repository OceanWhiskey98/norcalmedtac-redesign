import { describe, expect, test } from "vitest";
import {
  getPacificBusinessDateKey,
  isDateKeyOnOrAfter,
  isUpcomingPacificDate,
} from "./pacific-business-date";

describe("Pacific business date", () => {
  test("keeps a same-day class during the Pacific morning", () => {
    const now = new Date("2026-07-14T15:00:00.000Z");
    expect(getPacificBusinessDateKey(now)).toBe("2026-07-14");
    expect(isUpcomingPacificDate("2026-07-14", now)).toBe(true);
  });

  test("keeps a same-day class when UTC is already the next day", () => {
    const pacificEvening = new Date("2026-07-15T05:30:00.000Z");
    expect(getPacificBusinessDateKey(pacificEvening)).toBe("2026-07-14");
    expect(isUpcomingPacificDate("2026-07-14", pacificEvening)).toBe(true);
  });

  test("changes date at Pacific midnight", () => {
    expect(
      getPacificBusinessDateKey(new Date("2026-07-15T06:59:59.999Z")),
    ).toBe("2026-07-14");
    expect(
      getPacificBusinessDateKey(new Date("2026-07-15T07:00:00.000Z")),
    ).toBe("2026-07-15");
  });

  test("stays stable across daylight-saving transitions", () => {
    expect(
      getPacificBusinessDateKey(new Date("2026-03-08T09:59:00.000Z")),
    ).toBe("2026-03-08");
    expect(
      getPacificBusinessDateKey(new Date("2026-03-08T10:01:00.000Z")),
    ).toBe("2026-03-08");
    expect(
      getPacificBusinessDateKey(new Date("2026-11-01T08:30:00.000Z")),
    ).toBe("2026-11-01");
    expect(
      getPacificBusinessDateKey(new Date("2026-11-01T09:30:00.000Z")),
    ).toBe("2026-11-01");
  });

  test("compares normalized date-only class values", () => {
    expect(isDateKeyOnOrAfter("2026-07-14", "2026-07-14")).toBe(true);
    expect(isDateKeyOnOrAfter("2026-07-15", "2026-07-14")).toBe(true);
    expect(isDateKeyOnOrAfter("2026-07-13", "2026-07-14")).toBe(false);
    expect(isDateKeyOnOrAfter("July 14, 2026", "2026-07-14")).toBe(false);
  });

  test("separates future and past classes", () => {
    const now = new Date("2026-12-31T20:00:00.000Z");
    expect(isUpcomingPacificDate("2027-01-01", now)).toBe(true);
    expect(isUpcomingPacificDate("2026-12-30", now)).toBe(false);
  });
});
