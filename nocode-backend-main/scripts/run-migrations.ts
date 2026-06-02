import { MikroORM } from "@mikro-orm/core";
import mikroOrmConfig from "../src/mikro-orm.config";

async function run() {
  const orm = await MikroORM.init(mikroOrmConfig as any);
  try {
    console.log("Running migrations...");
    await orm.getMigrator().up();
    console.log("Migrations applied successfully.");
  } finally {
    await orm.close(true);
  }
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
