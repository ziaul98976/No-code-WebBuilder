import express from "express";
import cors from "cors";
import { logger } from "./src/utils/logger.js";
import { transporter } from "./src/utils/nodemailer.js";
import cookieParser from "cookie-parser";
// Import all middlewares from central location
import {
  correlationMiddleware,
  loggingMiddleware,
  healthCheck,
  dbHealthCheck,
  ormRequestContext,
  errorHandler,
  notFoundHandler
} from "./src/middlewares/index.js";
import { TenantsDB } from "./src/webEngine/tenantsDb.js";
import { apiRouter } from "./src/routes/api.route.js";
import { authMiddleware } from "./src/middlewares/auth.middleware.js";
import { supabase } from "./src/utils/supabase.js";
import { tpRouter } from "./src/webEngine/tp-api.js";
await supabase.storage.getBucket("no_code_uploads").then(({ data, error }) => {
  if (error) {
    logger.error("Error accessing Supabase storage bucket:", error);
  } else {
    logger.info("Successfully accessed Supabase storage bucket:", data);
  }
});
const app = express();

// ============================================
// MIDDLEWARE SEQUENCE (Order matters!)
// ============================================

// 1. Correlation ID middleware - Must be first for request tracking
//    Sets up AsyncLocalStorage context with correlation ID for all subsequent logs
app.use(correlationMiddleware);

// 2. Logging middleware - Early to capture all requests
//    Uses correlation ID from step 1 for structured logging
app.use(loggingMiddleware);

// 3. CORS middleware - Before routes for cross-origin handling

app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? [process.env.PROD_FRONTEND_URL as string]
        : [process.env.PROD_FRONTEND_URL as string, process.env.DEV_FRONTEND_URL as string],
    credentials: true
  })
);

logger.info(`Environment: ${process.env.NODE_ENV}`);

// 4. Health check endpoints - Before auth/body parsing for quick responses
app.get("/health", healthCheck);
app.get("/health/db", dbHealthCheck);
try {
  await TenantsDB.getInstance().connect();
} catch (err) {
  logger.error("Could not connect to tenants DB, continuing without tenants DB:", err);
}
// 5. Verify SMTP connection on startup
await transporter
  .verify()
  .then(() => {
    logger.info("SMTP Server is ready to take our messages");
  })
  .catch((err) => {
    logger.error("Error with SMTP Server:", err);
  });

// 6. Better-auth routes - Before body parsing (handles its own parsing)
import { authRouter } from "./src/routes/auth.route.js";
// Mount better-auth as a catch-all for any /api/auth/* routes not handled by authRouter
//app.all("/api/auth/*splat", toNodeHandler(auth));

// 7. Body parsing middleware
app.use(express.json({limit:'10mb'}));
app.use(express.urlencoded({ extended: true, limit:'10mb' }));

// 8. ORM request context - Creates database context per request
//    Must be after body parsing, before application routes
app.use(ormRequestContext);

// ============================================
// APPLICATION ROUTES
// ============================================
import { tenantResolveMiddleware } from "./src/middlewares/tenantResolve.js";
import { asyncHandler } from "./src/utils/asyncHandler.js";
app.use(asyncHandler(tenantResolveMiddleware));
app.get("/", (req, res) => {
  res.send("Welcome to the Zipa Zapier Backend API!");
});
app.use(cookieParser());
app.use("/api/auth", authRouter);
app.use("/api", authMiddleware, apiRouter);
app.use("/tp-api", tpRouter);

// ============================================
// ERROR HANDLING (Must be last!)
// ============================================

// 9. 404 handler - Catches all undefined routes
app.use(notFoundHandler);

// 10. Global error handler - Must be the very last middleware
app.use(errorHandler);

export { app };
