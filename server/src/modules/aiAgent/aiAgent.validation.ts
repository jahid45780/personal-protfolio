import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeHttpOrRelativeUrl, { message: "Invalid or unsafe URL scheme" });

export const chatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a question before sending.")
    .max(1000, "Message is too long (maximum 1000 characters)."),
  sessionId: z
    .string()
    .trim()
    .max(64)
    .regex(/^[a-zA-Z0-9_-]*$/, "Invalid session identifier")
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1600),
      })
    )
    .max(20)
    .optional(),
});

export const updateAiSettingsSchema = z.object({
  enabled: z.boolean().optional(),
  floatingButtonEnabled: z.boolean().optional(),
  showOnHomepageOnly: z.boolean().optional(),
  agentName: z.string().trim().min(2).max(80).optional(),
  agentRole: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(5).max(400).optional(),
  avatarStyle: z.enum(["orb", "bot", "sparkles", "initials"]).optional(),
  avatarUrl: safeUrlSchema.optional(),
  welcomeMessage: z.string().trim().min(5).max(600).optional(),
  availabilityStatus: z.enum(["online", "busy", "offline"]).optional(),
  availabilityLabel: z.string().trim().min(2).max(80).optional(),
  suggestedQuestions: z
    .array(z.string().trim().min(2).max(120))
    .min(1)
    .max(8)
    .optional(),
  provider: z.enum(["gemini", "groq", "openrouter"]).optional(),
  modelId: z.string().trim().min(2).max(120).optional(),
  systemInstructions: z.string().trim().min(10).max(2000).optional(),
  maxResponseLength: z.coerce.number().int().min(150).max(3000).optional(),
  maxHistoryMessages: z.coerce.number().int().min(2).max(20).optional(),
  rateLimitPerMinute: z.coerce.number().int().min(2).max(60).optional(),
  requestTimeoutMs: z.coerce.number().int().min(3000).max(45000).optional(),
  fallbackMessage: z.string().trim().min(5).max(500).optional(),
  quotaExceededMessage: z.string().trim().min(5).max(500).optional(),
  retentionDays: z.coerce.number().int().min(1).max(365).optional(),
});

export const knowledgeCategorySchema = z.enum([
  "profile",
  "skills",
  "project",
  "business",
  "service",
  "experience",
  "goal",
  "faq",
]);

export const createKnowledgeSchema = z.object({
  category: knowledgeCategorySchema,
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().min(5).max(3500),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  priority: z.coerce.number().int().min(1).max(10).optional().default(5),
  published: z.boolean().optional().default(true),
});

export const updateKnowledgeSchema = createKnowledgeSchema.partial();

export const knowledgeQuerySchema = z.object({
  category: knowledgeCategorySchema.optional(),
});
