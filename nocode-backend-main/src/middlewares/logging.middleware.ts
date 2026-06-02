import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

/**
 * HTTP request logging middleware using custom logger
 * Replaces morgan with structured logging that integrates with our winston logger
 */
export const loggingMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  // Capture original end function
  const originalEnd = res.end;

  // Override res.end to log after response is sent
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  res.end = function (this: Response, ...args: any[]): Response {
    const duration = Date.now() - startTime;
    const { method, originalUrl, ip, httpVersion } = req;
    const { statusCode } = res;
    const contentLength = res.get("Content-Length") || "-";
    const userAgent = req.get("User-Agent") || "-";
    const referrer = req.get("Referrer") || req.get("Referer") || "-";

    const logData = {
      method,
      url: originalUrl,
      statusCode,
      duration,
      contentLength,
      ip: ip || req.socket.remoteAddress || "-",
      httpVersion,
      userAgent,
      referrer
    };

    // Determine log level based on status code
    const logLevel = statusCode >= 500 ? "error" : statusCode >= 400 ? "warn" : "info";

    const logMessage = `${method} ${originalUrl} ${statusCode} - ${duration}ms`;

    logger.log(logLevel, logMessage, logData);
    // log body params for POST/PUT/PATCH requests (avoid logging sensitive data in production)
    if (["POST", "PUT", "PATCH"].includes(method)) {
      logger.debug("Request body:", {
        body: req.body,
        correlationId: req.headers["x-correlation-id"] || undefined
      });
    }
    // Call original end function
    return originalEnd.apply(this, args as [chunk: unknown, encoding: BufferEncoding, cb?: () => void]);
  };

  next();
};

export default loggingMiddleware;
