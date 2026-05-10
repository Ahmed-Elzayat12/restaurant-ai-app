import { Router } from "express";
import { chatRequestSchema } from "../validation/schemas.js";
import { ChatService } from "../services/chat.service.js";

export const chatRouter = Router();
const chatService = new ChatService();

chatRouter.post("/", async (req, res, next) => {
  try {
    const payload = chatRequestSchema.parse(req.body);
    const response = await chatService.createChat(payload);
    res.json(response);
  } catch (error) {
    next(error);
  }
});
