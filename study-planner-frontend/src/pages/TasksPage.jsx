import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import TaskList from "../components/tasks/TaskList";
import FilterBar from "../components/filters/FilterBar";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StatusMessage";
import useTasks from "../hooks/useTasks";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import useDeleteTask from "../hooks/useDeleteTask";
import useLocalStorage from "../hooks/useLocalStorage";
import usePageTitle from "../hooks/usePageTitle";
import { DEFAULT_FILTERS, filterTasks, filtersStorageKey, getModules } from "../utils/filterTasks";
import { statusLabel } from "../utils/taskOptions";

export default function TasksPage() {
  usePageTitle("Tasks");
  const { tasks, status, error, reload, changeStatus } = useTasks();
  const { user } = useAuth();
  const showToast = useToast();
  const location = useLocation();
  const { requestDelete, dialog } = useDeleteTask();

  // Filter state lives here (the parent) and is passed down to FilterBar.
  // It's saved per user in localStorage, so each user's choices are remembered.
  const [savedFilters, setFilters] = useLocalStorage(
    filtersStorageKey(user?.username),
    DEFAULT_FILTERS
  );
  // Merge with defaults in case an older saved version is missing a field
  const filters = useMemo(() => ({ ...DEFAULT_FILTERS, ...savedFilters }), [savedFilters]);

  const updateFilters = (changes) => setFilters((current) => ({ ...current, ...changes }));
  const clearFilters = () => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort });

  // useMemo: only re-run the filtering when the tasks or filters actually change
  const visibleTasks = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const modules = useMemo(() => getModules(tasks), [tasks]);

  const handleStatusChange = async (task, newStatus) => {
    try {
      await changeStatus(task._id, newStatus);
      showToast(`"${task.title}" marked as ${statusLabel(newStatus).toLowerCase()}`);
    } catch (err) {
      showToast(`Couldn't update the status: ${err.message}`, "error");
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My tasks</h1>
          <p>Plan your study tasks and keep track of deadlines.</p>
        </div>
        <Link to="/tasks/new" state={{ from: location.pathname }} className="btn btn-primary">
          <span aria-hidden="true">+</span> New task
        </Link>
      </div>

      {status === "loading" && <LoadingState message="Loading your tasks..." />}
      {status === "error" && <ErrorState message={error} onRetry={reload} />}

      {status === "ready" && tasks.length === 0 && (
        <EmptyState title="No tasks yet">
          <p>Add your first study task to start planning.</p>
          <Link to="/tasks/new" className="btn btn-primary">
            Add a task
          </Link>
        </EmptyState>
      )}

      {status === "ready" && tasks.length > 0 && (
        <>
          <FilterBar
            filters={filters}
            onChange={updateFilters}
            onClear={clearFilters}
            modules={modules}
            shown={visibleTasks.length}
            total={tasks.length}
          />

          {/* Hidden heading keeps the heading order h1 > h2 > h3 for screen reader users */}
          <h2 className="visually-hidden">Task list</h2>
          {visibleTasks.length > 0 ? (
            <TaskList
              tasks={visibleTasks}
              search={filters.search}
              onStatusChange={handleStatusChange}
              onDelete={requestDelete}
            />
          ) : (
            <EmptyState title="No tasks match your filters">
              <p>Try a different search, or clear the filters to see everything.</p>
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </EmptyState>
          )}
        </>
      )}

      {dialog}
    </>
  );
}
