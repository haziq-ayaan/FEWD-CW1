import { createContext } from "react";

// Holds the logged-in user's tasks. Provided by TasksProvider, read with useTasks().
export const TasksContext = createContext(null);
