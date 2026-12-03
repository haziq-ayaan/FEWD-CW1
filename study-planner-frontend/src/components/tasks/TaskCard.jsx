import { Link, useLocation } from "react-router-dom";
import { PriorityBadge } from "./Badges";
import StatusSelect from "./StatusSelect";
import Highlight from "../common/Highlight";
import { describeDeadline, formatDate, isOverdue } from "../../utils/dateUtils";

// Displays one task with its actions. It doesn't call the API itself: the parent
// passes in onStatusChange and onDelete, so the card stays reusable and the
// data logic stays in one place (the page and TasksProvider).
export default function TaskCard({ task, search = "", onStatusChange, onDelete }) {
  const location = useLocation();
  const overdue = isOverdue(task);
  const hours =
    task.estimatedHours > 0 ? `${task.actualHours || 0} / ${task.estimatedHours} h` : null;

  return (
    <article
      className={`task-card${overdue ? " task-card--overdue" : ""}${
        task.status === "completed" ? " task-card--completed" : ""
      }`}
      aria-labelledby={`task-title-${task._id}`}
    >
      <div className="task-card__header">
        <h3 id={`task-title-${task._id}`} className="task-card__title">
          <Highlight text={task.title} search={search} />
        </h3>
        <PriorityBadge priority={task.priority} />
      </div>

      <p className="task-card__module">
        <Highlight text={task.module} search={search} />
      </p>

      {task.description && (
        <p className="task-card__description">
          <Highlight text={task.description} search={search} />
        </p>
      )}

      {task.tags?.length > 0 && (
        <ul className="tag-list" aria-label="Tags">
          {task.tags.map((tag) => (
            <li key={tag} className="tag">
              #<Highlight text={tag} search={search} />
            </li>
          ))}
        </ul>
      )}

      <p className={`deadline${overdue ? " deadline--overdue" : ""}`}>
        {overdue && <span className="visually-hidden">Overdue. </span>}
        <time dateTime={task.deadline}>{formatDate(task.deadline)}</time>
        {task.status !== "completed" && <> · {describeDeadline(task.deadline)}</>}
        {hours && <span className="task-card__hours"> · {hours}</span>}
      </p>

      <div className="task-card__actions">
        <StatusSelect
          taskId={task._id}
          taskTitle={task.title}
          status={task.status}
          onChange={(newStatus) => onStatusChange(task, newStatus)}
        />
        <div className="task-card__buttons">
          <Link
            to={`/tasks/${task._id}/edit`}
            state={{ from: location.pathname }}
            className="btn btn-secondary btn-sm"
            aria-label={`Edit ${task.title}`}
          >
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-danger-text"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
