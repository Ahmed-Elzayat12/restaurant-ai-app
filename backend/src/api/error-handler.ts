import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../lib/logger.js";

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ code: "NOT_FOUND", message: "Resource not found" });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  void next;
  if (error instanceof ZodError) {
    return res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Request validation failed",
      details: error.flatten()
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      code: error.code,
      message: error.message
    });
  }

  logger.error("Unhandled API error", {
    error: error instanceof Error ? error.message : "unknown"
  });

  return res.status(500).json({
    code: "INTERNAL_ERROR",
    message: "Something went wrong while processing the request"
  });
}
