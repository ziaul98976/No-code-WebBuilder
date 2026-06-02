import { MikroORM, RequestContext } from "@mikro-orm/postgresql";
import config from "../mikro-orm.config.js";
import { logger } from "./logger.js";
import { validateDatabaseConfig } from "../config/db.schema.js";
class DatabaseManager {
  private static instance: DatabaseManager;
  private orm: MikroORM | null = null;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public async initialize(): Promise<MikroORM> {
    if (this.isInitialized && this.orm) {
      return this.orm;
    }

    try {
      // Validate database configuration before initializing ORM
      const dbConfig = validateDatabaseConfig();
      logger.info(`Initializing database connection to ${dbConfig.DB_URI}`);

      this.orm = await MikroORM.init(config);

      // Auto-migration in development
      if (process.env.NODE_ENV === "development") {
        const migrator = this.orm.migrator;
        await migrator.createMigration();
        await migrator.up();
        logger.info("Development migrations applied successfully");
      }

      // Health check
      await this.orm.em.getConnection().execute("SELECT 1");
      logger.info("Database connection established successfully");

      this.isInitialized = true;
      return this.orm;
    } catch (error) {
      logger.error("Failed to initialize database connection:", error);
      throw error;
    }
  }

  public getORM(): MikroORM {
    if (!this.orm || !this.isInitialized) {
      throw new Error("Database not initialized. Call initialize() first.");
    }
    return this.orm;
  }

  public async close(): Promise<void> {
    if (this.orm) {
      await this.orm.close(true);
      this.isInitialized = false;
      logger.info("Database connection closed");
    }
  }

  // Health check method
  public async healthCheck(): Promise<boolean> {
    try {
      if (!this.orm) return false;
      await this.orm.em.getConnection().execute("SELECT 1");
      return true;
    } catch (error) {
      logger.error("Database health check failed:", error);
      return false;
    }
  }
}

// Initialize the database manager
const dbManager = DatabaseManager.getInstance();
export const orm = await dbManager.initialize();

// Graceful shutdown
process.on("SIGINT", async () => {
  await dbManager.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await dbManager.close();
  process.exit(0);
});

export { dbManager };
