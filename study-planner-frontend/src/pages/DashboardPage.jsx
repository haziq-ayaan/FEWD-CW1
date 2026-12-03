import { useMemo } from "react";
import { Link } from "react-router-dom";
import StatTile from "../components/dashboard/StatTile";
import UpNextList from "../components/dashboard/UpNextList";
import ModuleProgress from "../components/dashboard/ModuleProgress";
import WorkloadChart from "../components/dashboard/WorkloadChart";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StatusMessage";
import useTasks from "../hooks/useTasks";
import useAuth from "../hooks/useAuth";
import usePageTitle from "../hooks/usePageTitle";
import {
  getModuleProgress,
  getStats,
  getUpNext,
  getWeeklyWorkload,
  greeting,
} from "../utils/dashboardStats";
import { DEFAULT_FILTERS, filtersStorageKey } from "../utils/filterTasks";

// Overview page: what needs attention now, how each module is going, and how the
// workload is spread across the coming weeks. Built for the brief's goal of helping
// students "manage academic workload effectively".
export default function DashboardPage() {
  usePageTitle("Dashboard");
  const { tasks, status, error, reload } = useTasks();
  const { user } = useAuth();

  const stats = useMemo(() => getStats(tasks), [tasks]);
  const upNext = useMemo(() => getUpNext(tasks), [tasks]);
  const modules = useMemo(() => getModuleProgress(tasks), [tasks]);
  const workload = useMemo(() => getWeeklyWorkload(tasks), [tasks]);

  // Clicking a stat tile opens the task list already filtered to match it.
  // The task list reads its saved filters on load, so we save them first.
  const openFiltered = (changes) => () => {
    try {
      localStorage.setItem(
        filtersStorageKey(user?.username),
        JSON.stringify({ ...DEFAULT_FILTERS, ...changes })
      );
    } catch {
      // If storage isn't available the list simply opens unfiltered
    }
  };

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>
            {greeting()}
            {user?.username ? `, ${user.username}` : ""}
          </h1>
          <p>{today}</p>
        </div>
        <Link to="/tasks/new" state={{ from: "/dashboard" }} className="btn btn-primary">
          <span aria-hidden="true">+</span> New task
        </Link>
      </div>

      {status === "loading" && <LoadingState message="Loading your dashboard..." />}
      {status === "error" && <ErrorState message={error} onRetry={reload} />}

      {status === "ready" && tasks.length === 0 && (
        <EmptyState title="Welcome to Study Planner">
          <p>Add your first task and your deadlines and workload will appear here.</p>
          <Link to="/tasks/new" className="btn btn-primary">
            Add your first task
          </Link>
        </EmptyState>
      )}

      {status === "ready" && tasks.length > 0 && (
        <div className="dashboard">
          <section aria-labelledby="summary-heading" className="dashboard__summary">
            <h2 id="summary-heading" className="visually-hidden">
              Summary
            </h2>
            <ul className="stat-tiles">
              <StatTile
                value={stats.overdue}
                label="Overdue"
                detail={stats.overdue > 0 ? "Needs attention" : "All caught up"}
                tone={stats.overdue > 0 ? "danger" : "success"}
                to="/tasks"
                onClick={openFiltered({ deadline: "overdue" })}
              />
              <StatTile
                value={stats.dueThisWeek}
                label="Due in the next 7 days"
                tone="warning"
                to="/tasks"
                onClick={openFiltered({ deadline: "week", status: "all" })}
              />
              <StatTile
                value={stats.underway}
                label="Underway"
                tone="info"
                to="/tasks"
                onClick={openFiltered({ status: "underway" })}
              />
              <StatTile
                value={`${stats.completionPct}%`}
                label="Completed"
                detail={`${stats.completed} of ${stats.total} tasks`}
                tone="success"
                to="/tasks"
                onClick={openFiltered({ status: "completed" })}
              />
            </ul>
          </section>

          <section className="card dashboard__upnext" aria-labelledby="upnext-heading">
            <div className="section-heading">
              <h2 id="upnext-heading">Up next</h2>
              <Link to="/tasks" onClick={openFiltered({ status: "all" })}>
                All tasks
              </Link>
            </div>
            <UpNextList tasks={upNext} />
          </section>

          <section className="card dashboard__workload" aria-labelledby="workload-heading">
            <div className="section-heading">
              <h2 id="workload-heading">Workload by week</h2>
            </div>
            <WorkloadChart rows={workload} />
          </section>

          <section className="card dashboard__modules" aria-labelledby="modules-heading">
            <div className="section-heading">
              <h2 id="modules-heading">Progress by module</h2>
            </div>
            <ModuleProgress modules={modules} />
          </section>
        </div>
      )}
    </>
  );
}
