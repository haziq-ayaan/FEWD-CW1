import { Link } from "react-router-dom";
import CalendarTaskLink from "./CalendarTaskLink";
import { WEEKDAYS, buildMonthGrid } from "../../utils/calendarUtils";
import { todayString } from "../../utils/dateUtils";

// Month view (larger screens). A <table> is the right semantic element here:
// screen readers can announce the weekday column header for each day.
export default function MonthGrid({ year, month, tasksByDate, title }) {
  const weeks = buildMonthGrid(year, month);
  const today = todayString();

  return (
    <table className="month-grid">
      <caption className="visually-hidden">Tasks due in {title}</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((day) => (
            <th key={day.short} scope="col">
              <abbr title={day.long}>{day.short}</abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0].dateString}>
            {week.map((day) => {
              const dayTasks = tasksByDate[day.dateString] || [];
              const isToday = day.dateString === today;
              const fullDate = day.date.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              });
              return (
                <td
                  key={day.dateString}
                  className={[
                    "month-grid__day",
                    !day.inMonth && "month-grid__day--outside",
                    isToday && "month-grid__day--today",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={isToday ? "date" : undefined}
                >
                  <div className="month-grid__day-header">
                    <span className="month-grid__date">
                      <span aria-hidden="true">{day.date.getDate()}</span>
                      <span className="visually-hidden">
                        {fullDate}
                        {isToday ? " (today)" : ""}, {dayTasks.length}{" "}
                        {dayTasks.length === 1 ? "task" : "tasks"}
                      </span>
                    </span>
                    {day.dateString >= today && (
                      <Link
                        to={`/tasks/new?deadline=${day.dateString}`}
                        state={{ from: "/calendar" }}
                        className="month-grid__add"
                        aria-label={`Add a task due ${fullDate}`}
                      >
                        +
                      </Link>
                    )}
                  </div>
                  {dayTasks.length > 0 && (
                    <ul className="month-grid__tasks">
                      {dayTasks.map((task) => (
                        <li key={task._id}>
                          <CalendarTaskLink task={task} />
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
