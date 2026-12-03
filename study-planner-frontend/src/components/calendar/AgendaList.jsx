import CalendarTaskLink from "./CalendarTaskLink";
import { describeDeadline, formatDate, todayString } from "../../utils/dateUtils";

// Agenda view (small screens): a seven-column grid is too cramped on a phone,
// so the same month is shown as a list of days that have tasks.
export default function AgendaList({ year, month, tasksByDate }) {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const days = Object.keys(tasksByDate)
    .filter((date) => date.startsWith(prefix))
    .sort();
  const today = todayString();

  if (days.length === 0) {
    return <p className="agenda__empty">No tasks due this month.</p>;
  }

  return (
    <ol className="agenda">
      {days.map((date) => (
        <li key={date} className={`agenda__day${date === today ? " agenda__day--today" : ""}`}>
          <h3 className="agenda__date">
            <time dateTime={date}>{formatDate(date)}</time>
            <span className="agenda__relative">{describeDeadline(date)}</span>
          </h3>
          <ul className="agenda__tasks">
            {tasksByDate[date].map((task) => (
              <li key={task._id}>
                <CalendarTaskLink task={task} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
