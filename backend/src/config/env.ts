import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().default("gemini-1.5-flash"),
  ADMIN_SESSION_SECRET: z.string().min(1),
  WORKER_SHARED_SECRET: z.string().min(1),
  RESTAURANT_TIMEZONE: z.string().default("Africa/Cairo"),
  PORT: z.coerce.number().default(3001)
});

export const env = envSchema.parse(process.env);
