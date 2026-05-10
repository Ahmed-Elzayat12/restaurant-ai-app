import { AppDataSource } from "./database/data-source.js";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { createApp } from "./api/index.js";

async function bootstrap() {
  await AppDataSource.initialize();
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info("Backend listening", { port: env.PORT });
  });
}

bootstrap().catch((error) => {
  logger.error("Backend bootstrap failed", {
    error: error instanceof Error ? error.message : "unknown"
  });
  process.exitCode = 1;
});
