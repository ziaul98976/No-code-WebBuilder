import path from "path";
import dotenv from "dotenv";

// Load environment variables based on NODE_ENV for CLI usage
const envFile = process.env.NODE_ENV === "production" ? ".env" : process.env.NODE_ENV === "test" ? ".test.env" : ".dev.env";

dotenv.config({ path: path.resolve(process.cwd(), envFile) });
import { defineConfig } from "@mikro-orm/postgresql";
import { logger, dbLogger } from "./utils/logger.js";
import { Migrator } from "@mikro-orm/migrations";
import { EntityGenerator } from "@mikro-orm/entity-generator";
import { SeedManager } from "@mikro-orm/seeder";
import { validateDatabaseConfig } from "./config/db.schema.js";
import { TsMorphMetadataProvider } from "@mikro-orm/reflection";
const isProduction = process.env.NODE_ENV === "production";
// Get validated database configuration
const dbConfig = validateDatabaseConfig();

export default defineConfig({
  clientUrl: dbConfig.DB_URI,
  schema: dbConfig.DB_SCHEMA || "public",
  // never change entities path to src or something else because entities.auth should not be included in migrations
  entities: ["./dist/src/entities"],
  entitiesTs: ["./src/entities"],
  schemaGenerator: {
    disableForeignKeys: false,
    createForeignKeyConstraints: true,
    // Exclude schemas managed outside this app so migration diffs stay focused.
    ignoreSchema: ["auth", "storage", "realtime", "vault", "supabase_migrations", "better_auth"],
    // Guard against cross-schema table discovery by explicit table patterns.
    skipTables: [
      /^auth\..*/,
      /^storage\..*/,
      /^realtime\..*/,
      /^vault\..*/,
      /^supabase_migrations\..*/,
      /^better_auth\..*/
    ]
  },

  discovery: {
    disableDynamicFileAccess: false
  },
  debug: !isProduction,
  pool: { min: 1, max: 5 },

  // Connection retry logic

  migrations: {
    path: "./dist/src/migrations",
    pathTs: "./src/migrations",
    tableName: "mikro_orm_migrations",
    transactional: true, // Run each migration in a transaction
    allOrNothing: true, // Wrap all migrations in a single transaction
    safe: true, // In production, never drop columns/tables
    // snapshot: true, // Create migration snapshots for diffing
    emit: "ts", // Emit TypeScript migration files
    glob: "!(*.d).{js,ts}" // Migration file pattern
  },
  metadataProvider: TsMorphMetadataProvider,
  //   seeder: {
  //   path: './dist/seeders',
  //   pathTs: './src/seeders',
  //   defaultSeeder: 'DatabaseSeeder',
  //   glob: '!(*.d).{js,ts}',
  //   emit: 'ts',
  // },
  extensions: [Migrator, EntityGenerator, SeedManager],
  logger: (msg) => logger.debug(msg),
  colors: false
});
