import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";
import { ApiResponse } from "../utils/ApiResponse.js";

interface ErrorWithStatus extends Error {
  status?: number;
  statusCode?: number;
}

export const errorHandler = (err: ErrorWithStatus, req: Request, res: Response, next: NextFunction) => {
  // Log the error
  logger.error("Unhandled error:", {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    timestamp: new Date().toISOString()
  });

  // Don't log errors if headersSent
  if (res.headersSent) {
    return next(err);
  }

  // Set default error status
  const status = err.status || err.statusCode || 500;

  // Different error messages for production vs development
  const isDevelopment = process.env.NODE_ENV === "development";

  let message = "Internal Server Error";
  let errorDetails = null;

  if (isDevelopment) {
    message = err.message || "Internal Server Error";
    errorDetails = {
      stack: err.stack,
      name: err.name
    };
  } else {
    // In production, only show generic messages for 5xx errors
    if (status < 500) {
      message = err.message;
    }
  }

  return new ApiResponse(res, status, message, null, errorDetails, null);
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const message = `Route ${req.method} ${req.originalUrl} not found`;
  logger.warn(message, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get("User-Agent")
  });

  return new ApiResponse(res, 404, message);
};
