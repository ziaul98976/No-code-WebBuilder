import type { Request, Response, NextFunction } from "express";
import { dbManager } from "../utils/orm.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { logger } from "../utils/logger.js";

export const healthCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const startTime = Date.now();

    // Check database connectivity
    const isDbHealthy = await dbManager.healthCheck();
    const dbResponseTime = Date.now() - startTime;

    // Check ORM initialization
    const orm = dbManager.getORM();
    const isOrmInitialized = !!orm;

    // Basic memory usage
    const memoryUsage = process.memoryUsage();

    const healthStatus = {
      status: isDbHealthy && isOrmInitialized ? "healthy" : "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        connected: isDbHealthy,
        responseTime: `${dbResponseTime}ms`
      },
      orm: {
        initialized: isOrmInitialized
      },
      memory: {
        used: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
        external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`
      },
      environment: process.env.NODE_ENV || "unknown"
    };

    const statusCode = healthStatus.status === "healthy" ? 200 : 503;

    return new ApiResponse(res, statusCode, `API is ${healthStatus.status}`, healthStatus, null, null);
  } catch (error) {
    logger.error("Health check failed:", error);
    return new ApiResponse(
      res,
      503,
      "Health check failed",
      {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      null,
      null
    );
  }
};

export const dbHealthCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const startTime = Date.now();
    const isHealthy = await dbManager.healthCheck();
    const responseTime = Date.now() - startTime;

    if (isHealthy) {
      return new ApiResponse(
        res,
        200,
        "Database is healthy",
        {
          status: "healthy",
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString()
        },
        null,
        null
      );
    } else {
      return new ApiResponse(
        res,
        503,
        "Database is unhealthy",
        {
          status: "unhealthy",
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString()
        },
        null,
        null
      );
    }
  } catch (error) {
    logger.error("Database health check failed:", error);
    return new ApiResponse(
      res,
      503,
      "Database health check failed",
      {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      null,
      null
    );
  }
};
