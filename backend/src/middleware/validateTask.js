import mongoose from "mongoose";
import { PRIORITIES, STATUSES } from "../models/Task.js";
import { parseDueDate } from "../utils/dateUtils.js";

/**
 * Validates that the :id route parameter is a valid MongoDB ObjectId.
 */
export function validateObjectId(req, res, next) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID format.",
    });
  }
  return next();
}

/**
 * Validates and sanitizes request body for creating a new task.
 * Attaches clean fields onto req.validatedTask.
 */
export function validateCreateTask(req, res, next) {
  const body = req.body ?? {};
  const errors = {};

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    errors.title = "Task title is required and cannot be empty.";
  } else if (title.length > 120) {
    errors.title = "Task title must be 120 characters or fewer.";
  }

  let description = "";
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== "string") {
      errors.description = "Task description must be text.";
    } else {
      description = body.description.trim();
      if (description.length > 1000) {
        errors.description = "Task description must be 1000 characters or fewer.";
      }
    }
  }

  const priority =
    body.priority === undefined || body.priority === ""
      ? "Medium"
      : body.priority;
  if (!PRIORITIES.includes(priority)) {
    errors.priority = "Priority must be High, Medium, or Low.";
  }

  const dueDate = parseDueDate(body.dueDate);
  if (!dueDate) {
    errors.dueDate = "A valid due date (YYYY-MM-DD) is required.";
  }

  const status =
    body.status === undefined || body.status === "" ? "Pending" : body.status;
  if (!STATUSES.includes(status)) {
    errors.status = "Status must be Pending or Completed.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed. Please check the highlighted fields.",
      errors,
    });
  }

  req.validatedTask = {
    title,
    description,
    priority,
    dueDate,
    status,
  };

  return next();
}

/**
 * Validates and sanitizes request body for updating an existing task.
 * Supports both full and partial updates while rejecting invalid fields.
 */
export function validateUpdateTask(req, res, next) {
  const body = req.body ?? {};
  const errors = {};
  const updates = {};

  if (Object.keys(body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide at least one field to update.",
    });
  }

  if (body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      errors.title = "Task title cannot be empty.";
    } else if (title.length > 120) {
      errors.title = "Task title must be 120 characters or fewer.";
    } else {
      updates.title = title;
    }
  }

  if (body.description !== undefined) {
    if (body.description === null) {
      updates.description = "";
    } else if (typeof body.description !== "string") {
      errors.description = "Task description must be text.";
    } else {
      const description = body.description.trim();
      if (description.length > 1000) {
        errors.description = "Task description must be 1000 characters or fewer.";
      } else {
        updates.description = description;
      }
    }
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) {
      errors.priority = "Priority must be High, Medium, or Low.";
    } else {
      updates.priority = body.priority;
    }
  }

  if (body.dueDate !== undefined) {
    const dueDate = parseDueDate(body.dueDate);
    if (!dueDate) {
      errors.dueDate = "Please provide a valid due date (YYYY-MM-DD).";
    } else {
      updates.dueDate = dueDate;
    }
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      errors.status = "Status must be Pending or Completed.";
    } else {
      updates.status = body.status;
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed. Please check the highlighted fields.",
      errors,
    });
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid task fields were provided for update.",
    });
  }

  req.validatedTask = updates;
  return next();
}

/**
 * Validates optional explicit status payload for PATCH /api/tasks/:id/status.
 * If no status is supplied, the controller will toggle the current status.
 */
export function validateStatusToggle(req, res, next) {
  const { status } = req.body ?? {};
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be Pending or Completed.",
      errors: { status: "Status must be Pending or Completed." },
    });
  }
  return next();
}
