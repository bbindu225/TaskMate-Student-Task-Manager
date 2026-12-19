/**
 * Handles requests to undefined routes with a consistent 404 JSON response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Central error handling middleware.
 * Converts Mongoose, JSON syntax, and runtime errors into safe, meaningful responses.
 */
export function errorHandler(err, _req, res, _next) {
  // Invalid JSON body sent by client
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON in request body.",
    });
  }

  // Mongoose invalid ObjectId or type cast error
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid identifier or field value provided.",
    });
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }
    return res.status(400).json({
      success: false,
      message: "Validation failed. Please review your input.",
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `An account with this ${field} already exists.`,
      errors: { [field]: `This ${field} is already in use.` },
    });
  }

  // MongoDB network / connection errors
  if (
    err.name === "MongoNetworkError" ||
    err.name === "MongoServerSelectionError" ||
    err.name === "MongooseServerSelectionError"
  ) {
    console.error("Database connection error:", err.message);
    return res.status(503).json({
      success: false,
      message:
        "Database is temporarily unavailable. Please check your MongoDB connection and try again.",
    });
  }

  console.error("Unhandled server error:", err);

  const statusCode =
    Number.isInteger(err.statusCode) && err.statusCode >= 400
      ? err.statusCode
      : 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "An unexpected server error occurred. Please try again later."
        : err.message,
  });
}
