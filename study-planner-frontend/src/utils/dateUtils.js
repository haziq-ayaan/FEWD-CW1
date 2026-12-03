// Date helpers used across the app.
// Dates are stored as "YYYY-MM-DD" strings (what <input type="date"> produces),
// which also sort correctly as plain strings.

// Convert a Date object to "YYYY-MM-DD" in the user's local time zone
export const toDateString = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const todayString = () => toDateString(new Date());

// Turn "YYYY-MM-DD" into a local Date at midnight.
// (new Date("2026-12-03") would be treated as UTC and can show the wrong day.)
export const parseDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// Same rules as the server: correct format, a real calendar date, sensible year
export const isValidDateString = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  if (year < 2000 || year > 2100) return false;
  const date = parseDate(value);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

// Whole days from today until the date (negative = in the past)
export const daysUntil = (value) => {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((parseDate(value) - parseDate(todayString())) / msPerDay);
};

export const isOverdue = (task) =>
  Boolean(task.deadline) && task.status !== "completed" && daysUntil(task.deadline) < 0;

// "Thu 3 Dec 2026"
export const formatDate = (value) =>
  value
    ? parseDate(value).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No date";

// Friendly relative description: "Due today", "Due in 3 days", "2 days overdue"
export const describeDeadline = (value) => {
  if (!value) return "No deadline";
  const days = daysUntil(value);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return "1 day overdue";
  return `${Math.abs(days)} days overdue`;
};
