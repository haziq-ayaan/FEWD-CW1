import { useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import TaskForm from "../components/tasks/TaskForm";
import useTasks from "../hooks/useTasks";
import useToast from "../hooks/useToast";
import usePageTitle from "../hooks/usePageTitle";
import { EMPTY_TASK } from "../utils/taskFormValues";
import { getModules } from "../utils/filterTasks";
import { isValidDateString, todayString } from "../utils/dateUtils";

export default function NewTaskPage() {
  usePageTitle("New task");
  const { tasks, addTask } = useTasks();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  // Return to the page the user came from (list or calendar); links pass it in state
  const backTo = location.state?.from || "/tasks";
  const [searchParams] = useSearchParams();

  // The calendar links here as /tasks/new?deadline=2026-12-10 to pre-fill the date
  const presetDeadline = searchParams.get("deadline");
  const initialValues = {
    ...EMPTY_TASK,
    deadline:
      isValidDateString(presetDeadline) && presetDeadline >= todayString()
        ? presetDeadline
        : "",
  };

  const modules = useMemo(() => getModules(tasks), [tasks]);

  const handleSubmit = async (taskData) => {
    const created = await addTask(taskData);
    showToast(`Added "${created.title}"`);
    navigate(backTo);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>New task</h1>
          <p>Fields marked * are required.</p>
        </div>
      </div>
      <TaskForm
        initialValues={initialValues}
        modules={modules}
        submitLabel="Add task"
        onSubmit={handleSubmit}
        onCancel={() => navigate(backTo)}
      />
    </>
  );
}
