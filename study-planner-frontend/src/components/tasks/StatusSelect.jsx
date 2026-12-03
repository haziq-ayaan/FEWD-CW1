import { STATUS_OPTIONS } from "../../utils/taskOptions";

// Lets the user mark a task as not started / underway / completed straight from
// the card. A native <select> works with keyboard and screen readers out of the box.
// The label is visually hidden but tells screen reader users which task it belongs to.
export default function StatusSelect({ taskId, taskTitle, status, onChange }) {
  const id = `status-${taskId}`;
  return (
    <div className="status-select">
      <label htmlFor={id} className="visually-hidden">
        Status of {taskTitle}
      </label>
      <select
        id={id}
        className={`select select-sm status-select--${status}`}
        value={status}
        onChange={(e) => onChange(e.target.value)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
