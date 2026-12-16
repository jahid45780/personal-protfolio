import crypto from "node:crypto";
import dotenv from "dotenv";
import path from "node:path";
import { z } from "zod";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "server/.env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().optional().default(""),
  JWT_SECRET: z.string().optional().default(""),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
  APP_URL: z.string().optional().default(""),
  CORS_ORIGINS: z.string().optional().default(""),
  ADMIN_SETUP_CODE: z.string().optional().default(""),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  GEMINI_API_KEY: z.string().optional().default(""),
  GROQ_API_KEY: z.string().optional().default(""),
  OPENROUTER_API_KEY: z.string().optional().default(""),
  AI_PROVIDER: z.enum(["gemini", "groq", "openrouter"]).default("gemini"),
  AI_MODEL: z.string().optional().default("gemini-4-hydrogen"),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(3000).max(45000).default(15000),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  throw new Error("Environment validation failed");
}

const hasConfiguredJwtSecret = Boolean(
  parsed.data.JWT_SECRET && parsed.data.JWT_SECRET.trim().length >= 16
);

if (parsed.data.NODE_ENV === "production" && !hasConfiguredJwtSecret) {
  console.warn(
    "[Security] JWT_SECRET is missing or shorter than 16 characters in production. Using an ephemeral runtime secret; configure a persistent 32+ character JWT_SECRET."
  );
}

const runtimeJwtSecret = hasConfiguredJwtSecret
  ? parsed.data.JWT_SECRET.trim()
  : crypto.randomBytes(32).toString("hex");

export const env = {
  ...parsed.data,
  JWT_SECRET: runtimeJwtSecret,
  isProduction: parsed.data.NODE_ENV === "production",
};
