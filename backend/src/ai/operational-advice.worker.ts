import { AppDataSource } from "../database/data-source.js";
import { logger } from "../lib/logger.js";
import { OperationalAdviceService } from "../services/operational-advice.service.js";

async function run() {
  await AppDataSource.initialize();
  const service = new OperationalAdviceService();

  const end = new Date();
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
  const advice = await service.generateForPeriod(start.toISOString(), end.toISOString());

  logger.info("Operational advice generated", {
    adviceId: advice.id,
    periodStart: advice.periodStart.toISOString(),
    periodEnd: advice.periodEnd.toISOString()
  });

  await AppDataSource.destroy();
}

run().catch((error) => {
  logger.error("Operational advice worker failed", {
    error: error instanceof Error ? error.message : "unknown"
  });
  process.exitCode = 1;
});
