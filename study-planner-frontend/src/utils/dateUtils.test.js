import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  daysUntil,
  describeDeadline,
  isOverdue,
  isValidDateString,
  todayString,
} from "./dateUtils";

// Freeze "today" at Thursday 3 December 2026 so the tests give the same result every day
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 3, 10, 0, 0));
});
afterEach(() => vi.useRealTimers());

describe("isValidDateString", () => {
  it("accepts real dates in YYYY-MM-DD format", () => {
    expect(isValidDateString("2026-12-25")).toBe(true);
    expect(isValidDateString("2028-02-29")).toBe(true); // leap year
  });

  it("rejects dates that don't exist", () => {
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("2027-02-29")).toBe(false); // not a leap year
    expect(isValidDateString("2026-13-01")).toBe(false);
  });

  it("rejects the wrong format, empty values and silly years", () => {
    expect(isValidDateString("25/12/2026")).toBe(false);
    expect(isValidDateString("")).toBe(false);
    expect(isValidDateString(null)).toBe(false);
    expect(isValidDateString("1999-01-01")).toBe(false);
    expect(isValidDateString("20260-01-01")).toBe(false);
  });
});

describe("deadline helpers", () => {
  it("todayString uses the local date", () => {
    expect(todayString()).toBe("2026-12-03");
  });

  it("daysUntil counts whole days, negative in the past", () => {
    expect(daysUntil("2026-12-03")).toBe(0);
    expect(daysUntil("2026-12-10")).toBe(7);
    expect(daysUntil("2026-11-30")).toBe(-3);
    expect(daysUntil("2027-01-01")).toBe(29); // across the year end
  });

  it("describeDeadline gives readable text", () => {
    expect(describeDeadline("2026-12-03")).toBe("Due today");
    expect(describeDeadline("2026-12-04")).toBe("Due tomorrow");
    expect(describeDeadline("2026-12-08")).toBe("Due in 5 days");
    expect(describeDeadline("2026-12-02")).toBe("1 day overdue");
    expect(describeDeadline("2026-11-29")).toBe("4 days overdue");
  });

  it("isOverdue ignores completed tasks", () => {
    expect(isOverdue({ deadline: "2026-12-01", status: "underway" })).toBe(true);
    expect(isOverdue({ deadline: "2026-12-01", status: "completed" })).toBe(false);
    expect(isOverdue({ deadline: "2026-12-03", status: "not-started" })).toBe(false);
  });
});
