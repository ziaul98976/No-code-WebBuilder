import { Client } from "pg";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".dev.env") });

async function prepare() {
  const client = new Client({ connectionString: process.env.DB_URI });
  await client.connect();
  try {
    console.log("Ensuring pgcrypto extension exists...");
    await client.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);
    console.log("Ensuring schema exists...");
    const schema = process.env.DB_SCHEMA || "no_code";
    await client.query(`CREATE SCHEMA IF NOT EXISTS \"${schema}\";`);
    console.log("Database prepared.");
  } finally {
    await client.end();
  }
}

prepare().catch((err) => {
  console.error("Failed to prepare DB:", err);
  process.exit(1);
});
