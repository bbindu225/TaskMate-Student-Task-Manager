import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { getDatabaseStatus } from "./config/db.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server requests (curl, Postman, same-origin proxy)
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const corsError = new Error(
          `Origin ${origin} is not allowed by CORS.`
        );
        corsError.statusCode = 403;
        return callback(corsError);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: "1mb" }));

  // Root welcome response
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      name: "TaskMate API",
      version: "1.0.0",
      message: "TaskMate Student Task Manager API is running.",
    });
  });

  // Health endpoint for frontend status badge and deployment probes
  app.get("/api/health", (_req, res) => {
    const db = getDatabaseStatus();
    res.status(db.connected ? 200 : 503).json({
      success: db.connected,
      status: db.connected ? "ok" : "degraded",
      database: db.state,
      timestamp: new Date().toISOString(),
    });
  });

  // Authentication routes (signup, login, current user)
  app.use("/api/auth", authRoutes);

  // Core Task CRUD & statistics routes (protected by JWT)
  app.use("/api/tasks", taskRoutes);

  // 404 and centralized error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
