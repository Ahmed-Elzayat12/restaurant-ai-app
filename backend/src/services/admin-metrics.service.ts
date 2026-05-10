import { AppDataSource } from "../database/data-source.js";
import { ChatLogEntity } from "../database/entities/chat-log.entity.js";
import { MenuEntity } from "../database/entities/menu.entity.js";
import { OfferEntity } from "../database/entities/offer.entity.js";
import { OrderEntity } from "../database/entities/order.entity.js";
import type { MetricQuery } from "../validation/schemas.js";

function inRange(date: Date, from: Date, to: Date) {
  return date >= from && date <= to;
}

export class AdminMetricsService {
  private readonly chatLogRepo = AppDataSource.getRepository(ChatLogEntity);
  private readonly menuRepo = AppDataSource.getRepository(MenuEntity);
  private readonly offerRepo = AppDataSource.getRepository(OfferEntity);
  private readonly orderRepo = AppDataSource.getRepository(OrderEntity);

  async getLostRevenue(query: MetricQuery) {
    const from = new Date(query.from);
    const to = new Date(query.to);
    const [logs, menu] = await Promise.all([this.chatLogRepo.find(), this.menuRepo.find()]);
    const categoryAverage = new Map<string, number>();

    for (const item of menu) {
      const current = categoryAverage.get(item.category) ?? 0;
      categoryAverage.set(item.category, current + item.priceCents);
    }

    const counts = new Map<string, { category: string; count: number; examples: string[] }>();
    for (const log of logs.filter((item) => item.unavailableRequest && inRange(item.createdAt, from, to))) {
      const label = log.requestedItemName ?? log.intentCategory ?? "Unknown request";
      const category = log.intentCategory ?? "uncategorized";
      const current = counts.get(label) ?? { category, count: 0, examples: [] };
      current.count += 1;
      current.examples = [...new Set([...current.examples, log.userMessage])].slice(0, 3);
      counts.set(label, current);
    }

    return {
      period: { from: query.from, to: query.to },
      items: Array.from(counts.entries()).map(([label, data]) => ({
        label,
        category: data.category,
        requestCount: data.count,
        examples: data.examples,
        estimatedOpportunityCents: data.count * (categoryAverage.get(data.category) ?? 1200)
      }))
    };
  }

  async getPeakIntent(query: MetricQuery) {
    const from = new Date(query.from);
    const to = new Date(query.to);
    const logs = await this.chatLogRepo.find();
    const hours = new Map<string, number>();

    for (const log of logs.filter((item) => inRange(item.createdAt, from, to))) {
      const hour = log.createdAt.toISOString().slice(0, 13) + ":00";
      hours.set(hour, (hours.get(hour) ?? 0) + 1);
    }

    return {
      period: { from: query.from, to: query.to },
      hours: Array.from(hours.entries())
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([hourLocal, requestCount]) => ({ hourLocal, requestCount }))
    };
  }

  async getConversionRate(query: MetricQuery) {
    const from = new Date(query.from);
    const to = new Date(query.to);
    const logs = await this.chatLogRepo.find();
    const filtered = logs.filter((item) => inRange(item.createdAt, from, to));
    const suggestedCount = filtered.reduce((sum, item) => sum + item.suggestions.length, 0);
    const convertedCount = filtered.reduce((sum, item) => sum + item.convertedMenuItemIds.length, 0);

    return {
      period: { from: query.from, to: query.to },
      suggestedCount,
      convertedCount,
      conversionRate: suggestedCount === 0 ? 0 : convertedCount / suggestedCount
    };
  }

  async getMetricSnapshot(query: MetricQuery) {
    const [lostRevenue, peakIntent, conversionRate, offers, orders] = await Promise.all([
      this.getLostRevenue(query),
      this.getPeakIntent(query),
      this.getConversionRate(query),
      this.offerRepo.find(),
      this.orderRepo.find()
    ]);

    return {
      lostRevenue,
      peakIntent,
      conversionRate,
      activeOfferCount: offers.filter((offer) => offer.isActive).length,
      cartCount: orders.filter((order) => order.status === "cart").length
    };
  }
}
