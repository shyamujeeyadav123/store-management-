import { ValidationError, UniqueConstraintError } from "sequelize";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";

/**
 * 404 handler for unmatched routes.
 */
export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralised error handler. Normalises Sequelize and operational
 * errors into a consistent JSON envelope.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details || null;

  if (err instanceof UniqueConstraintError) {
    statusCode = 409;
    message = "A record with these details already exists";
    details = err.errors?.map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof ValidationError) {
    statusCode = 400;
    message = "Validation failed";
    details = err.errors?.map((e) => ({ field: e.path, message: e.message }));
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
    ...(env.nodeEnv === "development" && statusCode >= 500
      ? { stack: err.stack }
      : {}),
  });
};
