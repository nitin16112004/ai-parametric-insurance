import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { startScheduler } from "./jobs/scheduler.js";
import { logger } from "./utils/logger.js";

const bootstrap = async () => {
  await connectDB();
  app.listen(env.PORT, () => logger.info(`Server running at http://localhost:${env.PORT}`));
  startScheduler();
};

bootstrap().catch((e) => {
  logger.error("Boot failure:", e);
  process.exit(1);
});