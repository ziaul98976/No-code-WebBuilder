import path from "path";
import dotenv from "dotenv";
import { logger } from "./src/utils/logger.js";

// use es2022 modules
dotenv.config({ path: path.resolve(process.cwd(), ".test.env") });
if (Number(process.env.TEST_ENV) == 1) {
  logger.info("Env is loaded");
  logger.info(`NODE_ENV: ${process.env.NODE_ENV}`);  
} else {
  logger.error("Env is not loaded");
}
const { app } = await import("./app.js");

const PORT: number = Number(process.env.PORT);

app.listen(PORT, () => {
  console.log(`Server is running: http://localhost:${PORT}`);
});

export default app;
