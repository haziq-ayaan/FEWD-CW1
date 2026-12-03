import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getModuleProgress,
  getStats,
  getUpNext,
  getWeeklyWorkload,
  remainingHours,
} from "./dashboardStats";
import { buildMonthGrid } from "./calendarUtils";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 3, 10, 0, 0)); // Thursday 3 Dec 2026
});
afterEach(() => vi.useRealTimers());

const task = (fields) => ({
  _id: fields.title,
  module: "FEWD",
  status: "not-started",
  estimatedHours: 0,
  actualHours: 0,
  ...fields,
});

const tasks = [
  task({ title: "Overdue", deadline: "2026-12-01", estimatedHours: 3, actualHours: 1 }),
  task({ title: "This week", deadline: "2026-12-05", estimatedHours: 4, status: "underway" }),
  task({ title: "Next week", deadline: "2026-12-09", estimatedHours: 12, module: "Maths" }),
  task({ title: "Done", deadline: "2026-12-04", estimatedHours: 8, status: "completed" }),
];

describe("remainingHours", () => {
  it("is the estimate minus time spent, never negative", () => {
    expect(remainingHours({ estimatedHours: 5, actualHours: 2 })).toBe(3);
    expect(remainingHours({ estimatedHours: 2, actualHours: 5 })).toBe(0);
    expect(remainingHours({})).toBe(0);
  });
});

describe("getStats", () => {
  it("counts overdue, due soon, underway and completion", () => {
    expect(getStats(tasks)).toEqual({
      total: 4,
      completed: 1,
      completionPct: 25,
      overdue: 1,
      dueThisWeek: 2, // completed task not counted
      underway: 1,
    });
  });

  it("handles no tasks without dividing by zero", () => {
    expect(getStats([]).completionPct).toBe(0);
  });
});

describe("getUpNext", () => {
  it("lists unfinished tasks, overdue first", () => {
    expect(getUpNext(tasks).map((t) => t.title)).toEqual(["Overdue", "This week", "Next week"]);
  });
});

describe("getModuleProgress", () => {
  it("counts completed vs total per module, biggest first", () => {
    expect(getModuleProgress(tasks)).toEqual([
      { module: "FEWD", total: 3, completed: 1, pct: 33 },
      { module: "Maths", total: 1, completed: 0, pct: 0 },
    ]);
  });
});

describe("getWeeklyWorkload", () => {
  const rows = getWeeklyWorkload(tasks, 3);

  it("puts unfinished overdue work in its own row first", () => {
    expect(rows[0]).toMatchObject({ key: "overdue", hours: 2, taskCount: 1 });
  });

  it("groups remaining hours by week starting on Monday, skipping completed tasks", () => {
    expect(rows[1]).toMatchObject({ label: "This week", key: "2026-11-30", hours: 4 });
    expect(rows[2]).toMatchObject({ label: "Next week", key: "2026-12-07", hours: 12 });
  });

  it("flags weeks over 10 hours as heavy", () => {
    expect(rows.map((r) => r.heavy)).toEqual([false, false, true, false]);
  });
});

describe("buildMonthGrid", () => {
  it("starts on a Monday and covers the whole month", () => {
    const weeks = buildMonthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(weeks[0][0].dateString).toBe("2026-11-30");
    expect(weeks[0][0].inMonth).toBe(false);
    expect(weeks[0][1].dateString).toBe("2026-12-01");
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks.at(-1).some((day) => day.dateString === "2026-12-31")).toBe(true);
  });
});
