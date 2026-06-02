import { createLogger, format, transports, Logger } from "winston";
import "winston-daily-rotate-file";
import { AsyncLocalStorage } from "async_hooks";
import { randomUUID } from "crypto";

const { combine, timestamp, printf, colorize, errors, json } = format;

const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = process.env.NODE_ENV === "development";

// Async local storage for request context (correlation ID)
export interface RequestContext {
  correlationId: string;
  requestId?: string;
  userId?: string;
}

export const asyncLocalStorage = new AsyncLocalStorage<RequestContext>();

// Helper to get current correlation ID
export const getCorrelationId = (): string => {
  return asyncLocalStorage.getStore()?.correlationId ?? "no-context";
};

// Helper to generate a new correlation ID
export const generateCorrelationId = (): string => randomUUID();

// Add correlation ID and request context to logs
const addCorrelationId = format((info) => {
  const store = asyncLocalStorage.getStore();
  if (store) {
    info.correlationId = store.correlationId;
    if (store.requestId) info.requestId = store.requestId;
    if (store.userId) info.userId = store.userId;
  } else {
    info.correlationId = "no-context";
  }
  return info;
})();

// Console format for development
const devFormat = printf((info) => {
  const correlationId = info.correlationId ? `[${String(info.correlationId).slice(0, 8)}]` : "";
  let log = `${info.timestamp} ${correlationId} ${info.level}: ${info.message}`;

  if (info.stack) {
    log = `${log}\n${info.stack}`;
  }
  if (info.errors && Array.isArray(info.errors)) {
    log = `${log}\nError Details: ${JSON.stringify(info.errors, null, 2)}`;
  }
  if (info.query) {
    log = `${log}\nQuery: ${info.query}`;
  }
  if (info.params) {
    log = `${log}\nParams: ${JSON.stringify(info.params)}`;
  }
  if (info.duration !== undefined) {
    log = `${log} (${info.duration}ms)`;
  }

  return log;
});

const logger: Logger = createLogger({
  level: isProduction ? "info" : "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    errors({ stack: true }),
    addCorrelationId,
    isProduction ? json() : devFormat
  ),
  defaultMeta: { service: "nocode-backend" },
  transports: [
    new transports.Console({
      format: combine(colorize(), devFormat),
      level: isProduction ? "info" : "debug"
    }),
    ...(isDevelopment
      ? [
          new transports.File({ filename: "logs/error.log", level: "error" }),
          new transports.File({ filename: "logs/database.log", level: "verbose" }),
          new transports.File({ filename: "logs/combined.log" })
        ]
      : [])
  ],
  exceptionHandlers: [
    new transports.Console({
      format: combine(colorize(), devFormat)
    }),
    ...(isDevelopment ? [new transports.File({ filename: "logs/exceptions.log" })] : [])
  ],
  rejectionHandlers: [
    new transports.Console({
      format: combine(colorize(), devFormat)
    }),
    ...(isDevelopment ? [new transports.File({ filename: "logs/rejections.log" })] : [])
  ],
  exitOnError: false // Don't exit on handled exceptions
});

// Database query logger for MikroORM integration
export const dbLogger = {
  logQuery: (query: string, params?: unknown[], duration?: number): void => {
    logger.verbose("Database Query", {
      query,
      params,
      duration,
      type: "query"
    });
  },
  logQueryError: (query: string, params?: unknown[], error?: Error): void => {
    logger.error("Database Query Error", {
      query,
      params,
      error: error?.message,
      stack: error?.stack,
      type: "query-error"
    });
  },
  logQuerySlow: (query: string, params?: unknown[], duration?: number): void => {
    logger.warn("Slow Database Query", {
      query,
      params,
      duration,
      type: "slow-query"
    });
  }
};

export { logger };
