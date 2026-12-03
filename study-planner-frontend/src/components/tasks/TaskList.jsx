import TaskCard from "./TaskCard";

// Renders a list of tasks. Uses Array.map() to turn data into components,
// with the task's unique _id as the React key. Handlers are passed straight
// through to each card.
export default function TaskList({ tasks, search, onStatusChange, onDelete }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task._id}>
          <TaskCard
            task={task}
            search={search}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>
  );
}
