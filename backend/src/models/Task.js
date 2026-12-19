import mongoose from "mongoose";
import { isTaskOverdue } from "../utils/dateUtils.js";

export const PRIORITIES = ["High", "Medium", "Low"];
export const STATUSES = ["Pending", "Completed"];

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Task owner is required."],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Task title is required."],
      trim: true,
      minlength: [1, "Task title cannot be empty."],
      maxlength: [120, "Task title must be 120 characters or fewer."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Task description must be 1000 characters or fewer."],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: "Priority must be High, Medium, or Low.",
      },
      default: "Medium",
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required."],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: "Status must be Pending or Completed.",
      },
      default: "Pending",
    },
  },
  {
    collection: "tasks",
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.isOverdue = isTaskOverdue(ret);
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Helpful compound indexes for per-user filtering, searching, and dashboard stats
taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, priority: 1 });

export const Task = mongoose.model("Task", taskSchema);
