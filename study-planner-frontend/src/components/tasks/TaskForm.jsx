import { useRef, useState } from "react";
import FormField from "../common/FormField";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../../utils/taskOptions";
import { todayString } from "../../utils/dateUtils";
import { validateTaskForm } from "../../utils/validateTaskForm";
import { EMPTY_TASK, formValuesToTask } from "../../utils/taskFormValues";

// Order the fields appear in, used to focus the first one with an error
const FIELD_ORDER = [
  "title",
  "module",
  "deadline",
  "startDate",
  "priority",
  "status",
  "estimatedHours",
  "actualHours",
];

/**
 * Reusable form for both creating and editing a task (one component, two uses).
 * @param initialValues    starting form values
 * @param originalDeadline the saved deadline when editing (allows an overdue date to stay)
 * @param modules          the user's existing modules, offered as suggestions
 * @param onSubmit         async function(taskData) - throws ApiError on failure
 */
export default function TaskForm({
  initialValues = EMPTY_TASK,
  originalDeadline = null,
  modules = [],
  submitLabel = "Save task",
  onSubmit,
  onCancel,
  extraActions,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

  const isEditing = originalDeadline !== null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const focusFirstError = (found) => {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) formRef.current?.querySelector(`#${first}`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const found = validateTaskForm(values, originalDeadline);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(formValuesToTask(values));
      // The page navigates away on success, so no need to reset state here
    } catch (err) {
      if (Object.keys(err.fieldErrors || {}).length > 0) {
        setErrors(err.fieldErrors);
        focusFirstError(err.fieldErrors);
      } else {
        setFormError(err.message);
      }
      setSubmitting(false);
    }
  };

  // New deadlines can't be in the past, so stop the date picker offering them.
  // When editing an overdue task the saved date must still be selectable.
  const minDeadline =
    isEditing && originalDeadline < todayString() ? originalDeadline : todayString();

  return (
    <form ref={formRef} className="form card" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-error" role="alert">
          <p>{formError}</p>
        </div>
      )}

      <FormField
        id="title"
        label="Title"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
        maxLength={100}
        placeholder="e.g. Finish lab 5 exercises"
        required
      />

      <div className="form-row">
        <FormField
          id="module"
          label="Module or category"
          value={values.module}
          onChange={handleChange}
          error={errors.module}
          maxLength={60}
          list="module-suggestions"
          placeholder="e.g. Front-End Web Development"
          required
        />
        {/* Suggests modules the user has already used, so names stay consistent */}
        <datalist id="module-suggestions">
          {modules.map((module) => (
            <option key={module} value={module} />
          ))}
        </datalist>

        <FormField
          id="priority"
          label="Priority"
          as="select"
          value={values.priority}
          onChange={handleChange}
          error={errors.priority}
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FormField>
      </div>

      <FormField
        id="description"
        label="Description"
        as="textarea"
        rows={3}
        value={values.description}
        onChange={handleChange}
        placeholder="What needs to be done?"
      />

      <div className="form-row">
        <FormField
          id="startDate"
          label="Start date (optional)"
          type="date"
          value={values.startDate}
          onChange={handleChange}
          error={errors.startDate}
          max={values.deadline || undefined}
          hint="When you plan to start"
        />
        <FormField
          id="deadline"
          label="Deadline"
          type="date"
          value={values.deadline}
          onChange={handleChange}
          error={errors.deadline}
          min={minDeadline}
          hint="Can't be in the past"
          required
        />
        <FormField
          id="status"
          label="Status"
          as="select"
          value={values.status}
          onChange={handleChange}
          error={errors.status}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FormField>
      </div>

      <div className="form-row">
        <FormField
          id="estimatedHours"
          label="Estimated hours"
          type="number"
          min="0"
          max="1000"
          step="0.5"
          inputMode="decimal"
          value={values.estimatedHours}
          onChange={handleChange}
          error={errors.estimatedHours}
          hint="How long you think it will take"
        />
        <FormField
          id="actualHours"
          label="Hours spent so far"
          type="number"
          min="0"
          max="1000"
          step="0.5"
          inputMode="decimal"
          value={values.actualHours}
          onChange={handleChange}
          error={errors.actualHours}
        />
        <FormField
          id="tags"
          label="Tags"
          value={values.tags}
          onChange={handleChange}
          hint="Separate with commas, e.g. revision, group"
        />
      </div>

      <FormField
        id="notes"
        label="Notes"
        as="textarea"
        rows={3}
        value={values.notes}
        onChange={handleChange}
      />

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        {extraActions}
      </div>
    </form>
  );
}
