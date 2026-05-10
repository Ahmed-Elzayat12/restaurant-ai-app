import { Router } from "express";
import { cartAdditionSchema } from "../validation/schemas.js";
import { OrderService } from "../services/order.service.js";

export const ordersRouter = Router();
const orderService = new OrderService();

ordersRouter.post("/cart-additions", async (req, res, next) => {
  try {
    const payload = cartAdditionSchema.parse(req.body);
    const response = await orderService.recordCartAddition(payload);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
});
