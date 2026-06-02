import type { Request, Response, NextFunction } from "express";
import { asyncLocalStorage, generateCorrelationId, type RequestContext } from "../utils/logger.js";

/**
 * Middleware to set up correlation ID for request tracking.
 * Uses X-Correlation-ID header if provided, otherwise generates a new UUID.
 * The correlation ID is stored in AsyncLocalStorage for access across the request lifecycle.
 */
export const correlationMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const correlationId = (req.headers["x-correlation-id"] as string) || generateCorrelationId();

  // Set correlation ID in response header for client tracking
  res.setHeader("X-Correlation-ID", correlationId);

  const context: RequestContext = {
    correlationId,
    requestId: req.headers["x-request-id"] as string | undefined
  };

  // Run the rest of the request in the context of AsyncLocalStorage
  asyncLocalStorage.run(context, () => {
    next();
  });
};

/**
 * Helper to attach userId to the current request context.
 * Call this after authentication to include userId in logs.
 */
export const setUserIdInContext = (userId: string): void => {
  const store = asyncLocalStorage.getStore();
  if (store) {
    store.userId = userId;
  }
};
