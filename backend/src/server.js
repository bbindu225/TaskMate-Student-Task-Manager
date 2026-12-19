import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`TaskMate backend running at http://localhost:${PORT}`);
      console.log(`Health check available at http://localhost:${PORT}/api/health`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log("Server and MongoDB connection closed cleanly.");
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start TaskMate backend:", error.message);
    process.exit(1);
  }
}

startServer();
