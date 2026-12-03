import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_FILTERS, countActiveFilters, filterTasks, getModules } from "./filterTasks";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 3, 10, 0, 0)); // Thu 3 Dec 2026
});
afterEach(() => vi.useRealTimers());

const task = (fields) => ({
  _id: fields.title,
  description: "",
  module: "FEWD",
  priority: "medium",
  status: "not-started",
  tags: [],
  notes: "",
  updatedAt: "2026-12-01T10:00:00Z",
  ...fields,
});

const tasks = [
  task({ title: "React hooks", deadline: "2026-12-05", priority: "high", tags: ["react"] }),
  task({ title: "Essay", module: "Psychology", deadline: "2026-12-20", priority: "low" }),
  task({ title: "Old worksheet", module: "Databases", deadline: "2026-12-01", status: "underway" }),
  task({ title: "Done lab", deadline: "2026-11-30", status: "completed", notes: "used React" }),
  task({ title: "Due today", deadline: "2026-12-03", updatedAt: "2026-12-03T09:00:00Z" }),
];

const titles = (list) => list.map((t) => t.title);
const run = (changes) => titles(filterTasks(tasks, { ...DEFAULT_FILTERS, ...changes }));

describe("filterTasks", () => {
  it("returns every task, soonest deadline first, with the default filters", () => {
    expect(run({})).toEqual(["Done lab", "Old worksheet", "Due today", "React hooks", "Essay"]);
  });

  it("does not change the original array", () => {
    const copy = [...tasks];
    filterTasks(tasks, { ...DEFAULT_FILTERS, sort: "title" });
    expect(tasks).toEqual(copy);
  });

  it("searches title, notes and tags, ignoring case", () => {
    expect(run({ search: "REACT" })).toEqual(["Done lab", "React hooks"]);
  });

  it("needs every search word to match", () => {
    expect(run({ search: "react hooks" })).toEqual(["React hooks"]);
    expect(run({ search: "react essay" })).toEqual([]);
  });

  it("filters by module, status and priority", () => {
    expect(run({ module: "Psychology" })).toEqual(["Essay"]);
    expect(run({ status: "underway" })).toEqual(["Old worksheet"]);
    expect(run({ priority: "high" })).toEqual(["React hooks"]);
  });

  it("combines filters with AND", () => {
    expect(run({ module: "FEWD", status: "not-started" })).toEqual(["Due today", "React hooks"]);
  });

  it("filters by deadline: overdue excludes completed tasks", () => {
    expect(run({ deadline: "overdue" })).toEqual(["Old worksheet"]);
  });

  it("filters by deadline: today, next 7 days and this month", () => {
    expect(run({ deadline: "today" })).toEqual(["Due today"]);
    expect(run({ deadline: "week" })).toEqual(["Due today", "React hooks"]);
    expect(run({ deadline: "month" })).toEqual([
      "Old worksheet",
      "Due today",
      "React hooks",
      "Essay",
    ]);
  });

  it("filters by a custom range, with either end optional", () => {
    expect(run({ deadline: "range", from: "2026-12-02", to: "2026-12-10" })).toEqual([
      "Due today",
      "React hooks",
    ]);
    expect(run({ deadline: "range", from: "2026-12-04" })).toEqual(["React hooks", "Essay"]);
  });

  it("sorts by priority, then deadline", () => {
    expect(run({ sort: "priority" })).toEqual([
      "React hooks",
      "Done lab",
      "Old worksheet",
      "Due today",
      "Essay",
    ]);
  });

  it("sorts by most recently updated and by title", () => {
    expect(run({ sort: "updated" })[0]).toBe("Due today");
    expect(run({ sort: "title" })).toEqual([
      "Done lab",
      "Due today",
      "Essay",
      "Old worksheet",
      "React hooks",
    ]);
  });
});

describe("helpers", () => {
  it("getModules lists each module once, alphabetically", () => {
    expect(getModules(tasks)).toEqual(["Databases", "FEWD", "Psychology"]);
  });

  it("countActiveFilters ignores the sort order", () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    expect(countActiveFilters({ ...DEFAULT_FILTERS, sort: "title" })).toBe(0);
    expect(countActiveFilters({ ...DEFAULT_FILTERS, search: "x", status: "underway" })).toBe(2);
  });
});
