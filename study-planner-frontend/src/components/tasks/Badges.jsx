import { priorityLabel, statusLabel } from "../../utils/taskOptions";

// Small labelled badges. Each shows TEXT as well as colour, because colour alone
// isn't enough for colour-blind users (Lecture 8: perceivable).

export function StatusBadge({ status }) {
  return <span className={`badge badge-status-${status}`}>{statusLabel(status)}</span>;
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge-priority-${priority}`}>
      {priorityLabel(priority)} priority
    </span>
  );
}
