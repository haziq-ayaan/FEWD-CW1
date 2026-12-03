// Server-side validation for tasks.
// The React front end validates too, but the server must never trust the client:
// anyone can send a request straight to the API (e.g. with Postman), skipping the UI.

export const VALID_STATUS = ["not-started", "underway", "completed"];
export const VALID_PRIORITY = ["low", "medium", "high"];

// The only fields a client is allowed to set. Anything else (userId, _id, createdAt...)
// is ignored, which prevents a user re-assigning a task to someone else.
const ALLOWED_FIELDS = [
  "title",
  "description",
  "module",
  "startDate",
  "deadline",
  "priority",
  "status",
  "tags",
  "estimatedHours",
  "actualHours",
  "notes",
];

// Today's date as "YYYY-MM-DD" in the server's local time zone
export const todayString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

// True only for a real calendar date in "YYYY-MM-DD" format within a sensible range.
// Rejects things like "2026-02-30", "31/12/2026", "" and "20260-01-01".
export const isValidDateString = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  if (year < 2000 || year > 2100) return false;

  const date = new Date(year, month - 1, day);
  // If JavaScript "rolled over" the date (e.g. 30 Feb -> 2 Mar) it wasn't real
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

// Keep only the allowed fields
export const pickTaskFields = (body = {}) => {
  const picked = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  return picked;
};

/**
 * Validates task data.
 * @param {object} data      fields sent by the client (already passed through pickTaskFields)
 * @param {object} existing  the stored task when editing, or null when creating
 * @returns {object} errors keyed by field name - empty if the data is valid
 */
export const validateTask = (data, existing = null) => {
  const errors = {};
  const isCreate = existing === null;
  // When editing, fields that weren't sent keep their stored value
  const merged = { ...(existing || {}), ...data };

  // Title
  if (isCreate || data.title !== undefined) {
    const title = typeof merged.title === "string" ? merged.title.trim() : "";
    if (!title) errors.title = "Title is required";
    else if (title.length > 100)
      errors.title = "Title must be 100 characters or fewer";
  }

  // Module
  if (data.module !== undefined && typeof data.module === "string" &&
      data.module.trim().length > 60) {
    errors.module = "Module name must be 60 characters or fewer";
  }

  // Deadline
  if (isCreate || data.deadline !== undefined) {
    if (!merged.deadline) {
      errors.deadline = "A deadline is required";
    } else if (!isValidDateString(merged.deadline)) {
      errors.deadline = "Deadline must be a real date (YYYY-MM-DD)";
    } else {
      // A new deadline can't be in the past. When editing, an existing (now overdue)
      // deadline is allowed to stay as it is so the user can still update the task.
      const deadlineChanged = isCreate || data.deadline !== existing.deadline;
      if (deadlineChanged && merged.deadline < todayString()) {
        errors.deadline = "Deadline cannot be in the past";
      }
    }
  }

  // Optional start date - must be a real date and not after the deadline
  if (merged.startDate) {
    if (!isValidDateString(merged.startDate)) {
      errors.startDate = "Start date must be a real date (YYYY-MM-DD)";
    } else if (
      isValidDateString(merged.deadline) &&
      merged.startDate > merged.deadline
    ) {
      errors.startDate = "Start date must be on or before the deadline";
    }
  }

  // Priority and status must be one of the allowed values
  if (data.priority !== undefined && !VALID_PRIORITY.includes(data.priority)) {
    errors.priority = `Priority must be one of: ${VALID_PRIORITY.join(", ")}`;
  }
  if (data.status !== undefined && !VALID_STATUS.includes(data.status)) {
    errors.status = `Status must be one of: ${VALID_STATUS.join(", ")}`;
  }

  // Hours must be sensible numbers
  for (const field of ["estimatedHours", "actualHours"]) {
    if (data[field] !== undefined) {
      const hours = Number(data[field]);
      if (Number.isNaN(hours) || hours < 0 || hours > 1000) {
        errors[field] = "Hours must be a number between 0 and 1000";
      }
    }
  }

  // Tags must be an array of short strings
  if (data.tags !== undefined) {
    if (
      !Array.isArray(data.tags) ||
      data.tags.some((t) => typeof t !== "string" || t.length > 30)
    ) {
      errors.tags = "Tags must be a list of words (30 characters max each)";
    }
  }

  return errors;
};
