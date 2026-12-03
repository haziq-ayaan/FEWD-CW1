import { useState } from "react";
import ConfirmDialog from "../components/common/ConfirmDialog";
import useTasks from "./useTasks";
import useToast from "./useToast";

// Shared "delete with confirmation" behaviour, used on the task list,
// edit page and calendar. Returns:
// - requestDelete(task): opens the confirmation dialog for that task
// - dialog: the <ConfirmDialog> element to render on the page
export default function useDeleteTask({ onDeleted } = {}) {
  const { removeTask } = useTasks();
  const showToast = useToast();
  const [task, setTask] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await removeTask(task._id);
      showToast(`Deleted "${task.title}"`);
      setTask(null);
      if (onDeleted) onDeleted();
    } catch (err) {
      showToast(`Couldn't delete the task: ${err.message}`, "error");
    } finally {
      setBusy(false);
    }
  };

  const dialog = (
    <ConfirmDialog
      open={task !== null}
      title="Delete this task?"
      message={
        task ? `"${task.title}" will be permanently deleted. This can't be undone.` : ""
      }
      confirmLabel="Delete task"
      danger
      busy={busy}
      onConfirm={confirm}
      onCancel={() => setTask(null)}
    />
  );

  return { requestDelete: setTask, dialog };
}
