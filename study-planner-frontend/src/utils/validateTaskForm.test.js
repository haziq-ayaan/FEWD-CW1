import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateTaskForm } from "./validateTaskForm";
import { EMPTY_TASK } from "./taskFormValues";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 3, 10, 0, 0)); // Thu 3 Dec 2026
});
afterEach(() => vi.useRealTimers());

const valid = { ...EMPTY_TASK, title: "Lab 5", module: "FEWD", deadline: "2026-12-10" };

describe("validateTaskForm", () => {
  it("accepts a valid task", () => {
    expect(validateTaskForm(valid)).toEqual({});
  });

  it("requires a title, module and deadline", () => {
    const errors = validateTaskForm(EMPTY_TASK);
    expect(Object.keys(errors).sort()).toEqual(["deadline", "module", "title"]);
  });

  it("treats a title of only spaces as empty", () => {
    expect(validateTaskForm({ ...valid, title: "   " }).title).toBeDefined();
  });

  it("rejects a new deadline in the past", () => {
    expect(validateTaskForm({ ...valid, deadline: "2026-12-02" }).deadline).toMatch(/past/);
  });

  it("allows a deadline of today", () => {
    expect(validateTaskForm({ ...valid, deadline: "2026-12-03" })).toEqual({});
  });

  it("rejects a date that doesn't exist", () => {
    expect(validateTaskForm({ ...valid, deadline: "2026-02-30" }).deadline).toBeDefined();
  });

  it("lets an overdue task keep its existing deadline when edited", () => {
    const overdue = { ...valid, deadline: "2026-11-28" };
    expect(validateTaskForm(overdue, "2026-11-28")).toEqual({});
  });

  it("does not allow an existing task's deadline to be moved into the past", () => {
    const moved = { ...valid, deadline: "2026-11-20" };
    expect(validateTaskForm(moved, "2026-11-28").deadline).toMatch(/past/);
  });

  it("rejects a start date after the deadline (an illogical range)", () => {
    const errors = validateTaskForm({ ...valid, startDate: "2026-12-11" });
    expect(errors.startDate).toMatch(/before the deadline/);
  });

  it("allows the start date to equal the deadline", () => {
    expect(validateTaskForm({ ...valid, startDate: "2026-12-10" })).toEqual({});
  });

  it("rejects negative or huge hours", () => {
    expect(validateTaskForm({ ...valid, estimatedHours: "-1" }).estimatedHours).toBeDefined();
    expect(validateTaskForm({ ...valid, actualHours: "5000" }).actualHours).toBeDefined();
    expect(validateTaskForm({ ...valid, estimatedHours: "2.5" })).toEqual({});
  });
});
