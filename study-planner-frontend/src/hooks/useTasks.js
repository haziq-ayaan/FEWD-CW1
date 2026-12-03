import { useContext } from "react";
import { TasksContext } from "../context/TasksContext";

// Access the shared tasks and the actions that change them
export default function useTasks() {
  const context = useContext(TasksContext);
  if (!context) throw new Error("useTasks must be used inside <TasksProvider>");
  return context;
}
