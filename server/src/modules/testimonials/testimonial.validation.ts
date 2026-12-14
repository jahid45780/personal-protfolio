import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

export const createTestimonialSchema = z.object({
  name: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(100),
  company: z.string().trim().max(120).optional().default(""),
  quote: z.string().trim().min(8).max(1200),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  avatarUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
    .optional()
    .default(""),
  status: z.enum(["approved", "hidden", "pending"]).default("approved"),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

export const updateTestimonialStatusSchema = z.object({
  status: z.enum(["approved", "hidden", "pending"]),
});
