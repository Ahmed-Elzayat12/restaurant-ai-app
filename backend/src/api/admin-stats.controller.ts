import { Router } from "express";
import { requireAdminAuth } from "./admin-auth.middleware.js";
import { metricQuerySchema } from "../validation/schemas.js";
import { AdminMetricsService } from "../services/admin-metrics.service.js";
import { OperationalAdviceService } from "../services/operational-advice.service.js";

export const adminRouter = Router();
const metricsService = new AdminMetricsService();
const adviceService = new OperationalAdviceService();

adminRouter.use(requireAdminAuth);

adminRouter.get("/stats/lost-revenue", async (req, res, next) => {
  try {
    const query = metricQuerySchema.parse(req.query);
    res.json(await metricsService.getLostRevenue(query));
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/stats/peak-intent", async (req, res, next) => {
  try {
    const query = metricQuerySchema.parse(req.query);
    res.json(await metricsService.getPeakIntent(query));
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/stats/conversion-rate", async (req, res, next) => {
  try {
    const query = metricQuerySchema.parse(req.query);
    res.json(await metricsService.getConversionRate(query));
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/operational-advice", async (req, res, next) => {
  try {
    const from = typeof req.query.from === "string" ? req.query.from : undefined;
    const to = typeof req.query.to === "string" ? req.query.to : undefined;
    res.json(await adviceService.list(from, to));
  } catch (error) {
    next(error);
  }
});
