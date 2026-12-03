import express from "express";

import {
  createTask,
  getTasksByUser,
  getTaskForUser,
  updateTask,
  deleteTask,
  updateStatus,
} from "../models/taskModel.js";
import {
  pickTaskFields,
  validateTask,
  VALID_STATUS,
} from "../utils/validateTask.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Every task route requires a logged-in user (fixes the unprotected status route)
router.use(authenticate);

// Wraps async route handlers so any unexpected error goes to the error handler in app.js
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const notFound = (res) => res.status(404).json({ error: "Task not found" });

// GET /api/tasks  (optional ?module=&status=&priority=)
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { module, status, priority } = req.query;
    const tasks = await getTasksByUser(req.user.userId, {
      module,
      status,
      priority,
    });
    res.json(tasks);
  })
);

// GET /api/tasks/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const task = await getTaskForUser(req.params.id, req.user.userId);
    if (!task) return notFound(res);
    res.json(task);
  })
);

// POST /api/tasks
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = pickTaskFields(req.body);
    const errors = validateTask(data);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: "Please fix the errors", errors });
    }

    const task = await createTask(data, req.user.userId);
    res.status(201).json(task);
  })
);

// PUT /api/tasks/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    // Load the task first: checks ownership and lets validation compare old vs new deadline
    const existing = await getTaskForUser(req.params.id, req.user.userId);
    if (!existing) return notFound(res);

    const data = pickTaskFields(req.body);
    const errors = validateTask(data, existing);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: "Please fix the errors", errors });
    }

    const updated = await updateTask(req.params.id, req.user.userId, data);
    res.json(updated);
  })
);

// PATCH /api/tasks/:id/status
router.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        error: `Status must be one of: ${VALID_STATUS.join(", ")}`,
      });
    }

    const updated = await updateStatus(req.params.id, req.user.userId, status);
    if (!updated) return notFound(res);
    res.json(updated);
  })
);

// DELETE /api/tasks/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const removed = await deleteTask(req.params.id, req.user.userId);
    if (removed === 0) return notFound(res);
    res.json({ message: "Task deleted", id: req.params.id });
  })
);

export default router;
