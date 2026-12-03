import { PriorityBadge, StatusBadge } from "./Badges";
import { describeDeadline, formatDate, isOverdue } from "../../utils/dateUtils";

// Displays one task. It only receives data through props and doesn't fetch or
// change anything itself, which keeps it simple and reusable (presentational component).
export default function TaskCard({ task }) {
  const overdue = isOverdue(task);

  return (
    <article
      className={`task-card${overdue ? " task-card--overdue" : ""}${
        task.status === "completed" ? " task-card--completed" : ""
      }`}
      aria-labelledby={`task-title-${task._id}`}
    >
      <div className="task-card__header">
        <h3 id={`task-title-${task._id}`} className="task-card__title">
          {task.title}
        </h3>
        <StatusBadge status={task.status} />
      </div>

      <p className="task-card__module">{task.module}</p>

      {task.description && <p className="task-card__description">{task.description}</p>}

      <div className="task-card__meta">
        <PriorityBadge priority={task.priority} />
        <span className={`deadline${overdue ? " deadline--overdue" : ""}`}>
          <time dateTime={task.deadline}>{formatDate(task.deadline)}</time>
          {task.status !== "completed" && <> · {describeDeadline(task.deadline)}</>}
        </span>
      </div>
    </article>
  );
}
