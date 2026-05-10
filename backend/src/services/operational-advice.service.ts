import { AppDataSource } from "../database/data-source.js";
import { OperationalAdviceEntity } from "../database/entities/operational-advice.entity.js";
import { AdminMetricsService } from "./admin-metrics.service.js";

export class OperationalAdviceService {
  private readonly repo = AppDataSource.getRepository(OperationalAdviceEntity);
  private readonly metricsService = new AdminMetricsService();

  async generateForPeriod(from: string, to: string) {
    const existing = await this.repo.findOneBy({
      restaurantId: "demo-restaurant",
      periodStart: new Date(from),
      periodEnd: new Date(to)
    });

    if (existing) {
      return existing;
    }

    const snapshot = await this.metricsService.getMetricSnapshot({ from, to });
    const summaryParts = [
      `Lost revenue items tracked: ${snapshot.lostRevenue.items.length}.`,
      `Peak intent hours tracked: ${snapshot.peakIntent.hours.length}.`,
      `Suggestion conversion rate: ${(snapshot.conversionRate.conversionRate * 100).toFixed(1)}%.`
    ];

    const recommendations = [
      "Restock or replace the most requested unavailable items.",
      "Schedule staff and prep for the top intent hours.",
      "Review low-converting suggestions and adjust offer placement."
    ];

    const advice = this.repo.create({
      restaurantId: "demo-restaurant",
      periodStart: new Date(from),
      periodEnd: new Date(to),
      summary: summaryParts.join(" "),
      recommendedActions: recommendations,
      sourceMetricSnapshot: snapshot,
      status: "generated",
      reviewedAt: null
    });

    return this.repo.save(advice);
  }

  async list(from?: string, to?: string) {
    const all = await this.repo.find({ order: { createdAt: "DESC" } });
    if (!from || !to) {
      return { items: all };
    }

    const fromDate = new Date(from);
    const toDate = new Date(to);
    return {
      items: all.filter((item) => item.periodStart >= fromDate && item.periodEnd <= toDate)
    };
  }
}
