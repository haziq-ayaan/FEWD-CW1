import { HEAVY_WEEK_HOURS } from "../../utils/dashboardStats";

const formatHours = (hours) => `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;

/**
 * Horizontal bar chart of remaining estimated hours due each week.
 * Built as a real <table> (Lecture 8: charts need a text alternative): screen
 * readers read the week, hours and task count from the table, while sighted users
 * also get the bars. One series, so one colour and no legend; heavy weeks are
 * flagged with an icon AND a text label, never colour alone.
 */
export default function WorkloadChart({ rows }) {
  const totalHours = rows.reduce((sum, row) => sum + row.hours, 0);

  if (totalHours === 0) {
    return (
      <p className="muted">
        Add <strong>estimated hours</strong> to your tasks to see how your workload is
        spread over the coming weeks.
      </p>
    );
  }

  // Scale bars against the biggest week, but never less than the heavy-week
  // threshold, so a light schedule doesn't look alarming
  const maxHours = Math.max(HEAVY_WEEK_HOURS, ...rows.map((row) => row.hours));
  const busiest = rows
    .filter((row) => !row.overdue)
    .reduce((best, row) => (row.hours > best.hours ? row : best), { hours: 0 });
  const heavyCount = rows.filter((row) => row.heavy && !row.overdue).length;

  return (
    <>
      {/* Written summary of the key message (Lecture 8: describe what the chart shows) */}
      <p className="workload__summary">
        {busiest.hours > 0 ? (
          <>
            Your busiest week is <strong>{busiest.phrase}</strong> ({busiest.range})
            with <strong>{formatHours(busiest.hours)}</strong> of work left.
          </>
        ) : (
          <>No estimated work is due in the coming weeks.</>
        )}{" "}
        {heavyCount > 0
          ? `${heavyCount} ${heavyCount === 1 ? "week is" : "weeks are"} over ${HEAVY_WEEK_HOURS} hours - consider starting early.`
          : `No week is over ${HEAVY_WEEK_HOURS} hours.`}
      </p>

      <div className="workload-scroll">
      <table className="workload">
        <caption className="visually-hidden">
          Remaining estimated hours of work due each week
        </caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">
              <span className="visually-hidden">Bar chart of hours</span>
            </th>
            <th scope="col" className="workload__num">
              Hours left
            </th>
            <th scope="col" className="workload__num">
              Tasks
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className={[
                "workload__row",
                row.heavy && "workload__row--heavy",
                row.overdue && "workload__row--overdue",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <th scope="row" className="workload__week">
                <span className="workload__label">{row.label}</span>
                <span className="workload__range">{row.range}</span>
              </th>
              <td className="workload__bar-cell" aria-hidden="true">
                <div
                  className="workload__bar"
                  style={{ width: `${(row.hours / maxHours) * 100}%` }}
                  // Hover shows the exact values
                  title={`${row.label}: ${formatHours(row.hours)} across ${row.taskCount} ${
                    row.taskCount === 1 ? "task" : "tasks"
                  }`}
                />
              </td>
              <td className="workload__num">
                {formatHours(row.hours)}
                {row.heavy && (
                  <span className="workload__flag">
                    <span aria-hidden="true">⚠</span> Heavy
                  </span>
                )}
              </td>
              <td className="workload__num">{row.taskCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
