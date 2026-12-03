// The allowed values for status and priority, with the labels shown to users.
// Kept in one place so forms, badges and filters always agree with the server.

export const STATUS_OPTIONS = [
  { value: "not-started", label: "Not started" },
  { value: "underway", label: "Underway" },
  { value: "completed", label: "Completed" },
];

export const PRIORITY_OPTIONS = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const labelFor = (options, value) =>
  options.find((option) => option.value === value)?.label ?? value;

export const statusLabel = (value) => labelFor(STATUS_OPTIONS, value);
export const priorityLabel = (value) => labelFor(PRIORITY_OPTIONS, value);

// Used when sorting by priority: high first
export const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
