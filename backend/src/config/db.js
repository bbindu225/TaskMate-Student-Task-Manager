import mongoose from "mongoose";

/**
 * Connects to MongoDB using the URI provided in MONGODB_URI.
 * Never logs the raw connection string to avoid leaking credentials.
 */
export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.trim() === "") {
    throw new Error(
      "MONGODB_URI is not defined. Copy backend/.env.example to backend/.env and add your MongoDB Atlas connection string."
    );
  }

  mongoose.set("strictQuery", true);

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB connected successfully (database: "${connection.connection.name}")`
  );

  return connection;
}

export function getDatabaseStatus() {
  const stateMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    state: stateMap[readyState] || "unknown",
  };
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
