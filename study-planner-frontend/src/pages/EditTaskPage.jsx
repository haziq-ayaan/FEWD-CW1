import { useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import TaskForm from "../components/tasks/TaskForm";
import { EmptyState, ErrorState, LoadingState } from "../components/common/StatusMessage";
import useTasks from "../hooks/useTasks";
import useToast from "../hooks/useToast";
import useDeleteTask from "../hooks/useDeleteTask";
import usePageTitle from "../hooks/usePageTitle";
import { taskToFormValues } from "../utils/taskFormValues";
import { getModules } from "../utils/filterTasks";

export default function EditTaskPage() {
  usePageTitle("Edit task");
  const { id } = useParams(); // the :id part of /tasks/:id/edit
  const { tasks, status, error, reload, editTask } = useTasks();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  // Return to the page the user came from (list or calendar); links pass it in state
  const backTo = location.state?.from || "/tasks";
  const { requestDelete, dialog } = useDeleteTask({
    onDeleted: () => navigate(backTo, { replace: true }),
  });

  const task = tasks.find((t) => t._id === id);
  const modules = useMemo(() => getModules(tasks), [tasks]);

  if (status === "loading") return <LoadingState message="Loading task..." />;
  if (status === "error") return <ErrorState message={error} onRetry={reload} />;
  if (!task) {
    // Also shown if someone tries another user's task id - the server never returns it
    return (
      <EmptyState title="Task not found">
        <p>It may have been deleted.</p>
        <Link to="/tasks" className="btn btn-primary">
          Back to my tasks
        </Link>
      </EmptyState>
    );
  }

  const handleSubmit = async (taskData) => {
    const updated = await editTask(task._id, taskData);
    showToast(`Saved changes to "${updated.title}"`);
    navigate(backTo);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Edit task</h1>
          <p>{task.title}</p>
        </div>
      </div>
      <TaskForm
        // key: if the task id changes, React creates a fresh form with the new values
        key={task._id}
        initialValues={taskToFormValues(task)}
        originalDeadline={task.deadline}
        modules={modules}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => navigate(backTo)}
        extraActions={
          <button
            type="button"
            className="btn btn-ghost btn-danger-text"
            onClick={() => requestDelete(task)}
          >
            Delete task
          </button>
        }
      />
      {dialog}
    </>
  );
}
