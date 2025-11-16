import { ENV } from "../config/env.js";
import httpStatus from "http-status";

// Global error handler
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging (only in development)
  if (ENV.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    const message = "Resource not found";
    error = { message, statusCode: httpStatus.NOT_FOUND };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = "Duplicate field value entered";
    error = { message, statusCode: httpStatus.BAD_REQUEST };
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    error = { message, statusCode: httpStatus.BAD_REQUEST };
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    const message = "Invalid token";
    error = { message, statusCode: httpStatus.UNAUTHORIZED };
  }

  if (err.name === "TokenExpiredError") {
    const message = "Token expired";
    error = { message, statusCode: httpStatus.UNAUTHORIZED };
  }

  // Default error response
  const statusCode = error.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  const message = error.message || "Internal Server Error";

  // Never expose stack trace in production
  const response = {
    success: false,
    error: message,
    ...(ENV.NODE_ENV === "development" && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
};

// 404 handler
export const notFound = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`);
  error.statusCode = httpStatus.NOT_FOUND;
  next(error);
};

// Async error handler wrapper
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
