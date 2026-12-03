import { useCallback, useEffect, useMemo, useState } from "react";
import { TasksContext } from "./TasksContext";
import * as api from "../services/api";

// Why Context here? The task list, calendar and dashboard pages all need the SAME
// tasks. Fetching once and sharing them means no duplicate requests, and a change made
// on one page (e.g. marking a task complete) shows on every page straight away.
// Passing the tasks down as props from App would mean "prop drilling" through
// layout components that don't use them (Lab 4).

// Fetches the tasks. Returns a promise of the next state rather than setting state
// itself, so it can be used safely from both the effect and the "Try again" button.
const fetchTasks = () =>
  api
    .getTasks()
    .then((data) => ({ tasks: data, status: "ready", error: "" }))
    .catch((err) => ({ tasks: [], status: "error", error: err.message }));

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [error, setError] = useState("");

  const applyResult = useCallback((result) => {
    setTasks(result.tasks);
    setStatus(result.status);
    setError(result.error);
  }, []);

  // Fetch once when the provider mounts (i.e. once the user is logged in).
  // The cleanup function ignores a late response if the user logs out first.
  useEffect(() => {
    let current = true;
    fetchTasks().then((result) => {
      if (current) applyResult(result);
    });
    return () => {
      current = false;
    };
  }, [applyResult]);

  // "Try again" button after an error
  const loadTasks = useCallback(() => {
    setStatus("loading");
    setError("");
    return fetchTasks().then(applyResult);
  }, [applyResult]);

  // Each action calls the API first, then updates local state immutably using the
  // server's response, so the UI always matches what was actually saved.
  // Errors are re-thrown so the calling form can show them to the user.

  const addTask = useCallback(async (taskData) => {
    const created = await api.createTask(taskData);
    setTasks((current) => [...current, created]);
    return created;
  }, []);

  const editTask = useCallback(async (id, changes) => {
    const updated = await api.updateTask(id, changes);
    setTasks((current) => current.map((t) => (t._id === id ? updated : t)));
    return updated;
  }, []);

  const changeStatus = useCallback(async (id, newStatus) => {
    const updated = await api.updateTaskStatus(id, newStatus);
    setTasks((current) => current.map((t) => (t._id === id ? updated : t)));
    return updated;
  }, []);

  const removeTask = useCallback(async (id) => {
    await api.deleteTask(id);
    setTasks((current) => current.filter((t) => t._id !== id));
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      status,
      error,
      reload: loadTasks,
      addTask,
      editTask,
      changeStatus,
      removeTask,
    }),
    [tasks, status, error, loadTasks, addTask, editTask, changeStatus, removeTask]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
