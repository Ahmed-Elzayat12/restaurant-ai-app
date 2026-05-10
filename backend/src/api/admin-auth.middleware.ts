import type { NextFunction, Request, Response } from "express";
import { ApiError } from "./error-handler.js";
import { env } from "../config/env.js";

export function requireAdminAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.headers["x-admin-secret"];
  if (token !== env.ADMIN_SESSION_SECRET) {
    return next(new ApiError(401, "UNAUTHORIZED", "Admin authentication required"));
  }
  return next();
}
