import TaskList from "../components/tasks/TaskList";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StatusMessage";
import useTasks from "../hooks/useTasks";
import usePageTitle from "../hooks/usePageTitle";

export default function TasksPage() {
  usePageTitle("Tasks");
  const { tasks, status, error, reload } = useTasks();

  // Sort a COPY by deadline - never mutate state directly
  const sortedTasks = [...tasks].sort((a, b) => a.deadline.localeCompare(b.deadline));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My tasks</h1>
          {status === "ready" && (
            <p>
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </p>
          )}
        </div>
      </div>

      {status === "loading" && <LoadingState message="Loading your tasks..." />}
      {status === "error" && <ErrorState message={error} onRetry={reload} />}
      {status === "ready" && tasks.length === 0 && (
        <EmptyState title="No tasks yet">
          <p>Add your first study task to start planning.</p>
        </EmptyState>
      )}
      {status === "ready" && tasks.length > 0 && <TaskList tasks={sortedTasks} />}
    </>
  );
}
