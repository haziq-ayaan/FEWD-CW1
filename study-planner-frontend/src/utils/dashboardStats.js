import { daysUntil, isOverdue, parseDate, todayString, toDateString } from "./dateUtils";

// Pure functions that turn the task list into the numbers shown on the dashboard.
// Keeping the calculations here (not inside components) means the dashboard
// components only deal with displaying results.

// A week with more remaining work than this is flagged as a "heavy week"
export const HEAVY_WEEK_HOURS = 10;

const isOpen = (task) => task.status !== "completed";

// Hours still to do on a task: estimate minus time already spent (never negative)
export const remainingHours = (task) =>
  Math.max((Number(task.estimatedHours) || 0) - (Number(task.actualHours) || 0), 0);

export function getStats(tasks) {
  const completed = tasks.filter((t) => t.status === "completed").length;
  return {
    total: tasks.length,
    completed,
    completionPct: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    overdue: tasks.filter(isOverdue).length,
    dueThisWeek: tasks.filter((t) => {
      if (!isOpen(t) || !t.deadline) return false;
      const days = daysUntil(t.deadline);
      return days >= 0 && days <= 7;
    }).length,
    underway: tasks.filter((t) => t.status === "underway").length,
  };
}

// The next unfinished tasks by deadline (overdue ones come first)
export const getUpNext = (tasks, count = 5) =>
  tasks
    .filter(isOpen)
    .sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""))
    .slice(0, count);

// Completed vs total for each module, biggest modules first
export function getModuleProgress(tasks) {
  const byModule = new Map();
  for (const task of tasks) {
    const entry = byModule.get(task.module) || { module: task.module, total: 0, completed: 0 };
    entry.total += 1;
    if (task.status === "completed") entry.completed += 1;
    byModule.set(task.module, entry);
  }
  return [...byModule.values()]
    .map((entry) => ({ ...entry, pct: Math.round((entry.completed / entry.total) * 100) }))
    .sort((a, b) => b.total - a.total || a.module.localeCompare(b.module));
}

// Monday of the week containing the given date
const startOfWeek = (date) => {
  const offset = (date.getDay() + 6) % 7; // Monday = 0
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
};

const shortDate = (date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/**
 * Remaining estimated hours of unfinished work, grouped by the week each task is due.
 * Unfinished overdue work is shown as its own "Overdue" row at the top, because it
 * still needs doing and adds to this week's load.
 */
export function getWeeklyWorkload(tasks, weekCount = 6) {
  const open = tasks.filter((t) => isOpen(t) && t.deadline);
  const today = todayString();
  const firstMonday = startOfWeek(parseDate(today));
  const rows = [];

  const overdueTasks = open.filter((t) => t.deadline < today);
  if (overdueTasks.length > 0) {
    rows.push({
      key: "overdue",
      label: "Overdue",
      phrase: "overdue",
      range: "Past deadline",
      hours: overdueTasks.reduce((sum, t) => sum + remainingHours(t), 0),
      taskCount: overdueTasks.length,
      overdue: true,
    });
  }

  for (let i = 0; i < weekCount; i++) {
    const start = new Date(firstMonday.getFullYear(), firstMonday.getMonth(), firstMonday.getDate() + i * 7);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const from = toDateString(start);
    const to = toDateString(end);
    // This week only counts from today onwards (earlier days are in "Overdue")
    const weekTasks = open.filter(
      (t) => t.deadline >= (i === 0 ? today : from) && t.deadline <= to
    );
    rows.push({
      key: from,
      label: i === 0 ? "This week" : i === 1 ? "Next week" : `w/c ${shortDate(start)}`,
      // How the week reads inside a sentence, e.g. "the week of 14 Dec"
      phrase: i === 0 ? "this week" : i === 1 ? "next week" : `the week of ${shortDate(start)}`,
      range: `${shortDate(start)} - ${shortDate(end)}`,
      hours: weekTasks.reduce((sum, t) => sum + remainingHours(t), 0),
      taskCount: weekTasks.length,
      overdue: false,
    });
  }

  return rows.map((row) => ({ ...row, heavy: row.hours > HEAVY_WEEK_HOURS }));
}

// "Good morning" / "Good afternoon" / "Good evening"
export const greeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};
