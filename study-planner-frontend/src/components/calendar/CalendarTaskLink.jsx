import { Link } from "react-router-dom";
import { isOverdue } from "../../utils/dateUtils";
import { priorityLabel, statusLabel } from "../../utils/taskOptions";

// A small clickable task "chip" shown on a calendar day. Opens the edit page.
// The colour shows priority; the hidden text gives screen readers the same information.
export default function CalendarTaskLink({ task }) {
  const overdue = isOverdue(task);
  const classes = [
    "cal-task",
    `cal-task--${task.priority}`,
    task.status === "completed" && "cal-task--completed",
    overdue && "cal-task--overdue",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link
      to={`/tasks/${task._id}/edit`}
      state={{ from: "/calendar" }}
      className={classes}
      title={task.title}
    >
      {task.status === "completed" && <span aria-hidden="true">✓ </span>}
      {task.title}
      <span className="visually-hidden">
        {" "}
        ({task.module}, {priorityLabel(task.priority)} priority, {statusLabel(task.status)}
        {overdue ? ", overdue" : ""})
      </span>
    </Link>
  );
}
