import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "../tasks/Badges";
import { describeDeadline, isOverdue } from "../../utils/dateUtils";

// The next few unfinished tasks, soonest deadline first
export default function UpNextList({ tasks }) {
  if (tasks.length === 0) {
    return <p className="muted">Nothing left to do. Enjoy the break!</p>;
  }

  return (
    <ol className="up-next">
      {tasks.map((task) => {
        const overdue = isOverdue(task);
        return (
          <li key={task._id} className="up-next__item">
            <div className="up-next__main">
              <Link
                to={`/tasks/${task._id}/edit`}
                state={{ from: "/dashboard" }}
                className="up-next__title"
              >
                {task.title}
              </Link>
              <span className="up-next__module">{task.module}</span>
            </div>
            <div className="up-next__meta">
              <span className={`deadline${overdue ? " deadline--overdue" : ""}`}>
                {describeDeadline(task.deadline)}
              </span>
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
