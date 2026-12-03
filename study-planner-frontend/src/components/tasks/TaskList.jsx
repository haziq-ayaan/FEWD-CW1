import TaskCard from "./TaskCard";

// Renders a list of tasks. Uses Array.map() to turn data into components,
// with the task's unique _id as the React key.
export default function TaskList({ tasks }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task._id}>
          <TaskCard task={task} />
        </li>
      ))}
    </ul>
  );
}
