// Progress per module: how many of its tasks are completed.
// The bar is decorative (aria-hidden); the text beside it says the same thing,
// so the information never depends on seeing the bar.
export default function ModuleProgress({ modules }) {
  return (
    <ul className="module-progress">
      {modules.map((m) => (
        <li key={m.module} className="module-progress__item">
          <div className="module-progress__header">
            <span className="module-progress__name">{m.module}</span>
            <span className="module-progress__count">
              {m.completed} of {m.total} done
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${m.pct}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
