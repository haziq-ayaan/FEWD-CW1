// Converting between saved tasks (API shape) and task form values (all strings,
// because that is what form inputs hold).

// The empty form, used when creating a task
export const EMPTY_TASK = {
  title: "",
  module: "",
  description: "",
  startDate: "",
  deadline: "",
  priority: "medium",
  status: "not-started",
  estimatedHours: "",
  actualHours: "",
  tags: "",
  notes: "",
};

// Convert a saved task into form values (all strings, as inputs expect)
export const taskToFormValues = (task) => ({
  title: task.title || "",
  module: task.module || "",
  description: task.description || "",
  startDate: task.startDate || "",
  deadline: task.deadline || "",
  priority: task.priority || "medium",
  status: task.status || "not-started",
  estimatedHours: task.estimatedHours ? String(task.estimatedHours) : "",
  actualHours: task.actualHours ? String(task.actualHours) : "",
  tags: (task.tags || []).join(", "),
  notes: task.notes || "",
});

// Convert form values into the shape the API expects
export const formValuesToTask = (values) => ({
  title: values.title.trim(),
  module: values.module.trim(),
  description: values.description.trim(),
  startDate: values.startDate || null,
  deadline: values.deadline,
  priority: values.priority,
  status: values.status,
  estimatedHours: values.estimatedHours === "" ? 0 : Number(values.estimatedHours),
  actualHours: values.actualHours === "" ? 0 : Number(values.actualHours),
  // "react, hooks" -> ["react", "hooks"], removing blanks and duplicates
  tags: [
    ...new Set(
      values.tags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    ),
  ],
  notes: values.notes.trim(),
});
