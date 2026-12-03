import { isValidDateString, todayString } from "./dateUtils";

// Client-side validation for the task form. Mirrors the server's rules
// (server/utils/validateTask.js) so users get instant feedback without a round trip.
// The server still validates everything, because client checks can be bypassed.

/**
 * @param {object} values           the form values
 * @param {string|null} originalDeadline  the saved deadline when editing, null when creating
 * @returns {object} errors keyed by field name (empty object = valid)
 */
export function validateTaskForm(values, originalDeadline = null) {
  const errors = {};

  const title = values.title.trim();
  if (!title) errors.title = "Enter a title for the task";
  else if (title.length > 100) errors.title = "Keep the title to 100 characters or fewer";

  if (!values.module.trim()) errors.module = "Enter the module or category";
  else if (values.module.trim().length > 60)
    errors.module = "Keep the module name to 60 characters or fewer";

  if (!values.deadline) {
    errors.deadline = "Choose a deadline";
  } else if (!isValidDateString(values.deadline)) {
    errors.deadline = "Enter a real date";
  } else if (values.deadline !== originalDeadline && values.deadline < todayString()) {
    // A new or changed deadline can't be in the past. An existing overdue
    // deadline can stay as it is, so overdue tasks can still be edited.
    errors.deadline = "The deadline can't be in the past";
  }

  if (values.startDate) {
    if (!isValidDateString(values.startDate)) {
      errors.startDate = "Enter a real date";
    } else if (isValidDateString(values.deadline) && values.startDate > values.deadline) {
      errors.startDate = "The start date must be on or before the deadline";
    }
  }

  for (const field of ["estimatedHours", "actualHours"]) {
    if (values[field] !== "") {
      const hours = Number(values[field]);
      if (Number.isNaN(hours) || hours < 0 || hours > 1000) {
        errors[field] = "Enter a number of hours between 0 and 1000";
      }
    }
  }

  return errors;
}
