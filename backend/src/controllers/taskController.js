import { Task, PRIORITIES, STATUSES } from "../models/Task.js";
import { getStartOfTodayUTC, escapeRegex } from "../utils/dateUtils.js";

const PRIORITY_RANK = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/**
 * GET /api/tasks/stats
 * Returns aggregated dashboard metrics, priority breakdown,
 * and overdue/upcoming previews.
 */
export async function getTaskStats(req, res, next) {
  try {
    const todayUTC = getStartOfTodayUTC();
    const userId = req.user._id;

    const [countsAgg, priorityAgg, titleAgg, upcomingTasks, overdueTasks] =
      await Promise.all([
        Task.aggregate([
          { $match: { user: userId } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              completed: {
                $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
              },
              pending: {
                $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
              },
              overdue: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$status", "Pending"] },
                        { $lt: ["$dueDate", todayUTC] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ]),
        Task.aggregate([
          { $match: { user: userId } },
          {
            $group: {
              _id: "$priority",
              total: { $sum: 1 },
              pending: {
                $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
              },
              completed: {
                $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
              },
            },
          },
        ]),
        Task.aggregate([
          { $match: { user: userId } },
          {
            $group: {
              _id: "$title",
              total: { $sum: 1 },
              completed: {
                $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
              },
              pending: {
                $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
              },
            },
          },
          { $sort: { pending: -1, total: -1, _id: 1 } },
        ]),
        Task.find({ user: userId, status: "Pending", dueDate: { $gte: todayUTC } })
          .sort({ dueDate: 1, createdAt: -1 })
          .limit(5),
        Task.find({ user: userId, status: "Pending", dueDate: { $lt: todayUTC } })
          .sort({ dueDate: 1, createdAt: -1 })
          .limit(5),
      ]);

    const summary = countsAgg[0] || {
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
    };

    const completionRate =
      summary.total > 0
        ? Math.round((summary.completed / summary.total) * 100)
        : 0;

    const byPriority = {
      High: { total: 0, pending: 0, completed: 0 },
      Medium: { total: 0, pending: 0, completed: 0 },
      Low: { total: 0, pending: 0, completed: 0 },
    };

    for (const item of priorityAgg) {
      if (byPriority[item._id]) {
        byPriority[item._id] = {
          total: item.total,
          pending: item.pending,
          completed: item.completed,
        };
      }
    }

    const byTitle = titleAgg.map((item) => ({
      title: item._id,
      total: item.total,
      completed: item.completed,
      pending: item.pending,
      completionRate:
        item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        total: summary.total,
        completed: summary.completed,
        pending: summary.pending,
        overdue: summary.overdue,
        completionRate,
        byPriority,
        byTitle,
        upcomingTasks,
        overdueTasks,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks
 * Lists tasks with optional search, priority, status, overdue, and sort filters.
 */
export async function getTasks(req, res, next) {
  try {
    const { search, priority, status, overdue, sort } = req.query;
    const filter = { user: req.user._id };
    const todayUTC = getStartOfTodayUTC();

    if (typeof search === "string" && search.trim() !== "") {
      filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
    }

    if (typeof priority === "string" && priority.trim() !== "") {
      if (PRIORITIES.includes(priority.trim())) {
        filter.priority = priority.trim();
      } else if (priority.trim().toLowerCase() !== "all") {
        return res.status(400).json({
          success: false,
          message: "Invalid priority filter. Use High, Medium, or Low.",
        });
      }
    }

    if (typeof status === "string" && status.trim() !== "") {
      if (STATUSES.includes(status.trim())) {
        filter.status = status.trim();
      } else if (status.trim().toLowerCase() !== "all") {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter. Use Pending or Completed.",
        });
      }
    }

    if (overdue === "true") {
      filter.status = "Pending";
      filter.dueDate = { $lt: todayUTC };
    }

    let sortQuery = { dueDate: 1, createdAt: -1 };
    let sortByPriorityInMemory = false;

    switch (sort) {
      case "dueDate_desc":
        sortQuery = { dueDate: -1, createdAt: -1 };
        break;
      case "newest":
        sortQuery = { createdAt: -1 };
        break;
      case "oldest":
        sortQuery = { createdAt: 1 };
        break;
      case "priority_desc":
        sortByPriorityInMemory = true;
        sortQuery = { dueDate: 1, createdAt: -1 };
        break;
      case "dueDate_asc":
      default:
        sortQuery = { dueDate: 1, createdAt: -1 };
        break;
    }

    let tasks = await Task.find(filter).sort(sortQuery);

    if (sortByPriorityInMemory) {
      tasks = [...tasks].sort((a, b) => {
        const diff =
          (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
        if (diff !== 0) return diff;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    }

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks/:id
 * Retrieves a single task by ID.
 */
export async function getTaskById(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/tasks
 * Creates a new task in MongoDB.
 */
export async function createTask(req, res, next) {
  try {
    const task = await Task.create({
      ...req.validatedTask,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/tasks/:id
 * Updates an existing task by ID.
 */
export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: req.validatedTask },
      { returnDocument: "after", runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/tasks/:id/status
 * Sets task status explicitly or toggles between Pending and Completed.
 */
export async function toggleTaskStatus(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const nextStatus =
      req.body?.status ?? (task.status === "Completed" ? "Pending" : "Completed");

    task.status = nextStatus;
    await task.save();

    return res.status(200).json({
      success: true,
      message:
        nextStatus === "Completed"
          ? "Task marked as completed."
          : "Task marked as pending.",
      data: task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/tasks/:id
 * Permanently deletes a task by ID.
 */
export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
      data: { id: task._id },
    });
  } catch (error) {
    return next(error);
  }
}
