import { toDateString } from "./dateUtils";

// Helpers for building the month calendar.

export const WEEKDAYS = [
  { short: "Mon", long: "Monday" },
  { short: "Tue", long: "Tuesday" },
  { short: "Wed", long: "Wednesday" },
  { short: "Thu", long: "Thursday" },
  { short: "Fri", long: "Friday" },
  { short: "Sat", long: "Saturday" },
  { short: "Sun", long: "Sunday" },
];

/**
 * Builds the weeks shown for a month, as an array of weeks, each an array of 7 days.
 * Weeks start on Monday (UK convention), and include days from the previous/next
 * month to fill the first and last rows.
 */
export function buildMonthGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1);
  // getDay(): Sunday = 0 ... Saturday = 6. Convert so Monday = 0 ... Sunday = 6
  const offset = (firstOfMonth.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  const lastOfMonth = new Date(year, month + 1, 0);
  const totalDays = offset + lastOfMonth.getDate();
  const weekCount = Math.ceil(totalDays / 7);

  const weeks = [];
  for (let w = 0; w < weekCount; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      week.push({
        date,
        dateString: toDateString(date),
        inMonth: date.getMonth() === month,
      });
    }
    weeks.push(week);
  }
  return weeks;
}

// Group tasks by their deadline: { "2026-12-10": [task, task], ... }
export function groupTasksByDeadline(tasks) {
  return tasks.reduce((groups, task) => {
    if (!task.deadline) return groups;
    if (!groups[task.deadline]) groups[task.deadline] = [];
    groups[task.deadline].push(task);
    return groups;
  }, {});
}

export const monthTitle = (year, month) =>
  new Date(year, month, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
