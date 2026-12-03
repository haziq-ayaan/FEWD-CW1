import { taskDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";
import { VALID_PRIORITY, VALID_STATUS } from "../utils/validateTask.js";

// Every query below includes the userId, so a user can only ever read or change
// their OWN tasks - even if they guess another task's id (prevents IDOR attacks).

// CREATE
export const createTask = async (task, userId) => {
  const now = new Date();

  const newTask = {
    _id: uuidv4(),
    userId, // always taken from the verified token, never from the request body

    title: task.title.trim(),
    description: task.description?.trim() || "",
    module: task.module?.trim() || "General",

    startDate: task.startDate || null,
    deadline: task.deadline,

    priority: VALID_PRIORITY.includes(task.priority) ? task.priority : "medium",
    status: VALID_STATUS.includes(task.status) ? task.status : "not-started",

    tags: Array.isArray(task.tags) ? task.tags : [],
    estimatedHours: Number(task.estimatedHours) || 0,
    actualHours: Number(task.actualHours) || 0,
    notes: task.notes || "",

    createdAt: now,
    updatedAt: now,
  };

  return taskDB.insert(newTask);
};

// READ - all tasks for one user, with optional server-side filters
export const getTasksByUser = (userId, filters = {}) => {
  const query = { userId };

  if (filters.module) query.module = filters.module;
  if (filters.priority) query.priority = filters.priority;
  if (filters.status) query.status = filters.status;

  // Soonest deadline first
  return taskDB.find(query).sort({ deadline: 1 });
};

// READ - one task, only if it belongs to this user
export const getTaskForUser = (id, userId) => taskDB.findOne({ _id: id, userId });

// UPDATE - returns the updated task, or null if it doesn't exist / isn't theirs
export const updateTask = async (id, userId, update) => {
  if (update.title) update.title = update.title.trim();
  if (update.module) update.module = update.module.trim();
  if (update.estimatedHours !== undefined)
    update.estimatedHours = Number(update.estimatedHours);
  if (update.actualHours !== undefined)
    update.actualHours = Number(update.actualHours);

  return taskDB.update(
    { _id: id, userId },
    { $set: { ...update, updatedAt: new Date() } },
    { returnUpdatedDocs: true }
  );
};

// UPDATE STATUS only
export const updateStatus = (id, userId, status) =>
  taskDB.update(
    { _id: id, userId },
    { $set: { status, updatedAt: new Date() } },
    { returnUpdatedDocs: true }
  );

// DELETE - returns the number of tasks removed (0 if not found / not theirs)
export const deleteTask = (id, userId) => taskDB.remove({ _id: id, userId });
