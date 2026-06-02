// Export all middleware from a central location
// Order of middleware execution matters - see app.ts for proper sequencing

// 1. Correlation middleware - First, for request tracking
export { correlationMiddleware, setUserIdInContext } from "./correlation.middleware.js";

// 2. Logging middleware - Early, to capture all requests
export { loggingMiddleware } from "./logging.middleware.js";

// 3. Health check endpoints - Before auth/body parsing for quick responses
export { healthCheck, dbHealthCheck } from "./health.middleware.js";

// 4. ORM request context - Creates database context per request
export { ormRequestContext } from "./orm.middleware.js";

// 5. Error handling - Should be applied last
export { errorHandler, notFoundHandler } from "./error.middleware.js";
