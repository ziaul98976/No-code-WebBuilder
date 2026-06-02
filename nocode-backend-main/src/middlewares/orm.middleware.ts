import { RequestContext } from "@mikro-orm/postgresql";
import { dbManager } from "../utils/orm.js";
import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";
import { ApiResponse } from "../utils/ApiResponse.js";

/**
 * Simple ORM middleware that creates a database context for each request
 */
export const ormRequestContext = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orm = dbManager.getORM();

    const isHealthy = await dbManager.healthCheck();
    if (!isHealthy) {
      logger.error("Database is not available");
      new ApiResponse(res, 503, "Database service unavailable");
      return;
    }

    // ✅ Fork a NEW EntityManager per request (fresh identity map / unit of work)
    const requestEm = orm.em.fork();
    // ✅ Bind the fork to this request's async context
    RequestContext.create(requestEm, () => {
      req.em = requestEm;
      next();
    });
  } catch (error) {
    logger.error("Database connection failed:", error);
    new ApiResponse(res, 500, "Database connection error");
  }
};

// Tell TypeScript that Request objects now have an 'em' property
