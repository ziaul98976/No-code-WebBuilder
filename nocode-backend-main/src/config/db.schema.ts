import { z } from "zod";
import { logger } from "../utils/logger.js";
// Database configuration validation schema
export const DatabaseConfigSchema = z.object({
  DB_URI: z.string().nonempty(),
  DB_SCHEMA: z.string(),
});

export const validateDatabaseConfig = () => {
  const parsed = DatabaseConfigSchema.safeParse(process.env);
  if (!parsed.success) {
    logger.error("Invalid database configuration:", z.treeifyError(parsed.error));
    throw new Error("Invalid database configuration");
  }
  return parsed.data;
};
