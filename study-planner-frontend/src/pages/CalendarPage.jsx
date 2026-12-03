import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MonthGrid from "../components/calendar/MonthGrid";
import AgendaList from "../components/calendar/AgendaList";
import { ErrorState, LoadingState } from "../components/common/StatusMessage";
import useTasks from "../hooks/useTasks";
import usePageTitle from "../hooks/usePageTitle";
import { groupTasksByDeadline, monthTitle } from "../utils/calendarUtils";

export default function CalendarPage() {
  usePageTitle("Calendar");
  const { tasks, status, error, reload } = useTasks();

  // The month being viewed. Stored as {year, month} - month is 0-11 like JavaScript Dates
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [showCompleted, setShowCompleted] = useState(true);

  const changeMonth = (amount) =>
    setView(({ year, month }) => {
      const date = new Date(year, month + amount, 1); // Date handles year rollover
      return { year: date.getFullYear(), month: date.getMonth() };
    });

  const goToToday = () => {
    const now = new Date();
    setView({ year: now.getFullYear(), month: now.getMonth() });
  };

  const tasksByDate = useMemo(
    () =>
      groupTasksByDeadline(
        showCompleted ? tasks : tasks.filter((t) => t.status !== "completed")
      ),
    [tasks, showCompleted]
  );

  const title = monthTitle(view.year, view.month);
  const prefix = `${view.year}-${String(view.month + 1).padStart(2, "0")}-`;
  const dueThisMonth = Object.entries(tasksByDate)
    .filter(([date]) => date.startsWith(prefix))
    .reduce((count, [, list]) => count + list.length, 0);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Calendar</h1>
          <p>See your deadlines by month. Select a task to edit it.</p>
        </div>
        <Link to="/tasks/new" state={{ from: "/calendar" }} className="btn btn-primary">
          <span aria-hidden="true">+</span> New task
        </Link>
      </div>

      {status === "loading" && <LoadingState message="Loading your calendar..." />}
      {status === "error" && <ErrorState message={error} onRetry={reload} />}

      {status === "ready" && (
        <section className="calendar card" aria-labelledby="calendar-title">
          <div className="calendar__toolbar">
            <div className="calendar__nav">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <h2 id="calendar-title" className="calendar__title" aria-live="polite">
                {title}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <span aria-hidden="true">›</span>
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={goToToday}>
                Today
              </button>
            </div>

            <div className="calendar__options">
              <p className="calendar__count">
                {dueThisMonth} {dueThisMonth === 1 ? "task" : "tasks"} due
              </p>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={showCompleted}
                  onChange={(e) => setShowCompleted(e.target.checked)}
                />
                Show completed
              </label>
            </div>
          </div>

          <div className="calendar__legend" aria-hidden="true">
            <span className="cal-task cal-task--high">High</span>
            <span className="cal-task cal-task--medium">Medium</span>
            <span className="cal-task cal-task--low">Low priority</span>
          </div>

          <div className="calendar__grid-view">
            <MonthGrid
              year={view.year}
              month={view.month}
              tasksByDate={tasksByDate}
              title={title}
            />
          </div>
          <div className="calendar__agenda-view">
            <AgendaList year={view.year} month={view.month} tasksByDate={tasksByDate} />
          </div>
        </section>
      )}
    </>
  );
}
