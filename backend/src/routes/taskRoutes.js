import { Router } from "express";
import {
  getTaskStats,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
} from "../controllers/taskController.js";
import { requireAuth } from "../middleware/auth.js";
import {
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
  validateStatusToggle,
} from "../middleware/validateTask.js";

const router = Router();

// All task endpoints require a valid JWT token
router.use(requireAuth);

// Note: Register /stats before /:id so Express does not treat "stats" as an ObjectId
router.get("/stats", getTaskStats);

router.route("/").get(getTasks).post(validateCreateTask, createTask);

router
  .route("/:id")
  .get(validateObjectId, getTaskById)
  .put(validateObjectId, validateUpdateTask, updateTask)
  .delete(validateObjectId, deleteTask);

router.patch(
  "/:id/status",
  validateObjectId,
  validateStatusToggle,
  toggleTaskStatus
);

export default router;
