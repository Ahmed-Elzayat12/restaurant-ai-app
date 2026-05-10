import cors from "cors";
import express from "express";
import { env } from "../config/env.js";
import { chatRouter } from "./chat.controller.js";
import { adminRouter } from "./admin-stats.controller.js";
import { errorHandler, notFoundHandler } from "./error-handler.js";
import { ordersRouter } from "./orders.controller.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timezone: env.RESTAURANT_TIMEZONE });
  });

  app.use("/chat", chatRouter);
  app.use("/orders", ordersRouter);
  app.use("/admin", adminRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
