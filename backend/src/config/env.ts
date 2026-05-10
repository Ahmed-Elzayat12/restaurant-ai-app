import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const currentDir = fileURLToPath(new URL(".", import.meta.url));
const backendRoot = resolve(currentDir, "../..");
const repoRoot = resolve(backendRoot, "..");

loadEnv({ path: resolve(repoRoot, ".env") });
loadEnv({ path: resolve(repoRoot, ".env.local"), override: true });
loadEnv({ path: resolve(backendRoot, ".env"), override: true });
loadEnv({ path: resolve(backendRoot, ".env.local"), override: true });

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().default("replace-with-local-key"),
  GEMINI_MODEL: z.string().default("gemini-1.5-flash"),
  ADMIN_SESSION_SECRET: z.string().default("replace-with-local-secret"),
  WORKER_SHARED_SECRET: z.string().default("replace-with-local-secret"),
  RESTAURANT_TIMEZONE: z.string().default("Africa/Cairo"),
  PORT: z.coerce.number().default(3001)
});

export const env = envSchema.parse(process.env);
