import { DEADLINE_OPTIONS, SORT_OPTIONS, DEFAULT_FILTERS } from "../../utils/filterTasks";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, priorityLabel, statusLabel } from "../../utils/taskOptions";
import { formatDate } from "../../utils/dateUtils";

// Search box + filter dropdowns + sort. This is a "controlled" component:
// it holds no state of its own. The current filters come in as props and every
// change is passed up to the parent through onChange (lifting state up - Lab 3).

export default function FilterBar({ filters, onChange, onClear, modules, shown, total }) {
  const update = (field) => (e) => onChange({ [field]: e.target.value });

  // Describe each active filter as a removable "chip"
  const chips = [];
  if (filters.search.trim())
    chips.push({ key: "search", label: `Search: "${filters.search.trim()}"` });
  if (filters.module !== "all") chips.push({ key: "module", label: `Module: ${filters.module}` });
  if (filters.status !== "all")
    chips.push({ key: "status", label: `Status: ${statusLabel(filters.status)}` });
  if (filters.priority !== "all")
    chips.push({ key: "priority", label: `Priority: ${priorityLabel(filters.priority)}` });
  if (filters.deadline === "range") {
    const range = [
      filters.from && `from ${formatDate(filters.from)}`,
      filters.to && `to ${formatDate(filters.to)}`,
    ]
      .filter(Boolean)
      .join(" ");
    chips.push({ key: "deadline", label: `Deadline: ${range || "any date"}` });
  } else if (filters.deadline !== "all") {
    const label = DEADLINE_OPTIONS.find((o) => o.value === filters.deadline)?.label;
    chips.push({ key: "deadline", label: `Deadline: ${label}` });
  }

  const removeChip = (key) =>
    onChange(
      key === "deadline"
        ? { deadline: "all", from: "", to: "" }
        : { [key]: DEFAULT_FILTERS[key] }
    );

  return (
    <section className="filter-bar card" aria-label="Search and filter tasks">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="task-search" className="label">
          Search tasks
        </label>
        <div className="search-input">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="search-input__icon">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            id="task-search"
            type="search"
            className="input"
            placeholder="Title, module, description, notes or tag"
            value={filters.search}
            onChange={update("search")}
            autoComplete="off"
          />
        </div>
      </form>

      <div className="filter-grid">
        <div className="field">
          <label htmlFor="filter-module">Module</label>
          <select id="filter-module" className="select" value={filters.module} onChange={update("module")}>
            <option value="all">All modules</option>
            {modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" className="select" value={filters.status} onChange={update("status")}>
            <option value="all">Any status</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-priority">Priority</label>
          <select
            id="filter-priority"
            className="select"
            value={filters.priority}
            onChange={update("priority")}
          >
            <option value="all">Any priority</option>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-deadline">Deadline</label>
          <select
            id="filter-deadline"
            className="select"
            value={filters.deadline}
            onChange={update("deadline")}
          >
            {DEADLINE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-sort">Sort by</label>
          <select id="filter-sort" className="select" value={filters.sort} onChange={update("sort")}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filters.deadline === "range" && (
        <fieldset className="date-range">
          <legend>Deadline between</legend>
          <div className="field">
            <label htmlFor="filter-from">From</label>
            <input
              id="filter-from"
              type="date"
              className="input"
              value={filters.from}
              max={filters.to || undefined}
              onChange={update("from")}
            />
          </div>
          <div className="field">
            <label htmlFor="filter-to">To</label>
            <input
              id="filter-to"
              type="date"
              className="input"
              value={filters.to}
              min={filters.from || undefined}
              onChange={update("to")}
            />
          </div>
        </fieldset>
      )}

      <div className="filter-summary">
        {/* aria-live: screen readers announce the new count as filters change */}
        <p className="filter-summary__count" aria-live="polite">
          Showing <strong>{shown}</strong> of {total} {total === 1 ? "task" : "tasks"}
        </p>
        {chips.length > 0 && (
          <ul className="chip-list" aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  className="chip"
                  onClick={() => removeChip(chip.key)}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
                Clear all
              </button>
            </li>
          </ul>
        )}
      </div>
    </section>
  );
}
