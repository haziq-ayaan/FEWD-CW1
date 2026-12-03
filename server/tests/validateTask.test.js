// Unit tests for the server's task validation (run with: npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isValidDateString,
  pickTaskFields,
  todayString,
  validateTask,
} from "../utils/validateTask.js";

// A date N days from today as YYYY-MM-DD
const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

test("isValidDateString accepts real dates only", () => {
  assert.equal(isValidDateString("2026-12-25"), true);
  assert.equal(isValidDateString("2028-02-29"), true);
  assert.equal(isValidDateString("2026-02-30"), false);
  assert.equal(isValidDateString("25/12/2026"), false);
  assert.equal(isValidDateString(""), false);
  assert.equal(isValidDateString(undefined), false);
  assert.equal(isValidDateString("1999-12-31"), false);
});

test("a valid new task has no errors", () => {
  assert.deepEqual(validateTask({ title: "Lab 5", deadline: inDays(3) }), {});
});

test("a new task needs a title and a deadline", () => {
  const errors = validateTask({});
  assert.ok(errors.title);
  assert.ok(errors.deadline);
});

test("a new deadline cannot be in the past, but today is allowed", () => {
  assert.match(validateTask({ title: "T", deadline: inDays(-1) }).deadline, /past/);
  assert.deepEqual(validateTask({ title: "T", deadline: todayString() }), {});
});

test("editing an overdue task keeps its existing deadline valid", () => {
  const existing = { title: "Old", deadline: inDays(-5) };
  assert.deepEqual(validateTask({ notes: "still going" }, existing), {});
  assert.match(validateTask({ deadline: inDays(-6) }, existing).deadline, /past/);
});

test("start date must not be after the deadline", () => {
  const errors = validateTask({ title: "T", deadline: inDays(2), startDate: inDays(5) });
  assert.match(errors.startDate, /before the deadline/);
});

test("priority, status, hours and tags are checked", () => {
  const errors = validateTask(
    { priority: "urgent", status: "done", estimatedHours: -2, tags: "not-a-list" },
    { title: "T", deadline: inDays(1) }
  );
  assert.deepEqual(Object.keys(errors).sort(), ["estimatedHours", "priority", "status", "tags"]);
});

test("pickTaskFields drops fields the client must not set", () => {
  const picked = pickTaskFields({ title: "T", userId: "someone-else", _id: "x", createdAt: 1 });
  assert.deepEqual(picked, { title: "T" });
});
