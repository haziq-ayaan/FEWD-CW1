import { daysUntil, isOverdue, parseDate, todayString, toDateString } from "./dateUtils";
import { PRIORITY_RANK } from "./taskOptions";

// Pure functions for searching, filtering and sorting tasks.
// "Pure" = same input always gives the same output and nothing outside is changed,
// which makes the logic easy to reason about, reuse and test.

// localStorage key for a user's saved filters (shared by the task list and dashboard)
export const filtersStorageKey = (username) => `study-planner:filters:${username ?? "guest"}`;

export const DEFAULT_FILTERS = {
  search: "",
  module: "all",
  status: "all",
  priority: "all",
  deadline: "all", // all | overdue | today | week | month | range
  from: "",
  to: "",
  sort: "deadline",
};

export const DEADLINE_OPTIONS = [
  { value: "all", label: "Any time" },
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Due today" },
  { value: "week", label: "Due in the next 7 days" },
  { value: "month", label: "Due this month" },
  { value: "range", label: "Custom date range" },
];

export const SORT_OPTIONS = [
  { value: "deadline", label: "Deadline (soonest first)" },
  { value: "priority", label: "Priority (highest first)" },
  { value: "updated", label: "Recently updated" },
  { value: "title", label: "Title (A-Z)" },
];

// Does the task's text contain every word typed in the search box?
// Searches title, description, module, notes and tags, ignoring case.
const matchesSearch = (task, search) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = [task.title, task.description, task.module, task.notes, ...(task.tags || [])]
    .join(" ")
    .toLowerCase();
  return words.every((word) => text.includes(word));
};

const matchesDeadline = (task, filters) => {
  const { deadline, from, to } = filters;
  if (deadline === "all") return true;
  if (!task.deadline) return false;

  const days = daysUntil(task.deadline);
  switch (deadline) {
    case "overdue":
      return isOverdue(task);
    case "today":
      return days === 0;
    case "week":
      return days >= 0 && days <= 7;
    case "month": {
      const now = parseDate(todayString());
      const lastDay = toDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0));
      const firstDay = toDateString(new Date(now.getFullYear(), now.getMonth(), 1));
      return task.deadline >= firstDay && task.deadline <= lastDay;
    }
    case "range":
      // Either end of the range can be left empty
      return (!from || task.deadline >= from) && (!to || task.deadline <= to);
    default:
      return true;
  }
};

const sorters = {
  deadline: (a, b) => (a.deadline || "").localeCompare(b.deadline || ""),
  priority: (a, b) =>
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
    (a.deadline || "").localeCompare(b.deadline || ""),
  updated: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
  title: (a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
};

// Apply every active filter (they combine with AND), then sort a copy
export function filterTasks(tasks, filters) {
  const filtered = tasks.filter(
    (task) =>
      matchesSearch(task, filters.search) &&
      (filters.module === "all" || task.module === filters.module) &&
      (filters.status === "all" || task.status === filters.status) &&
      (filters.priority === "all" || task.priority === filters.priority) &&
      matchesDeadline(task, filters)
  );
  return [...filtered].sort(sorters[filters.sort] || sorters.deadline);
}

// The user's modules, alphabetically, for the module filter dropdown
export const getModules = (tasks) =>
  [...new Set(tasks.map((t) => t.module).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

// Number of filters currently changed from the defaults (ignores sort order)
export const countActiveFilters = (filters) =>
  ["search", "module", "status", "priority", "deadline"].filter(
    (key) => filters[key] !== DEFAULT_FILTERS[key]
  ).length;
