import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

export const createExperienceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  company: z.string().trim().min(1).max(140),
  websiteUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
    .optional()
    .default(""),
  employmentType: z.string().trim().max(60).optional().default("Full-time"),
  startDate: z.string().trim().max(40).optional().default(""),
  endDate: z.string().trim().max(40).optional().default(""),
  period: z.string().trim().max(80).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  roleCategory: z.enum(["technical", "business", "hybrid"]).optional().default("hybrid"),
  description: z.string().trim().min(4).max(2000),
  responsibilities: z.array(z.string().trim().min(1).max(300)).default([]),
  achievements: z.array(z.string().trim().min(1).max(300)).optional().default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  businessImpact: z.string().trim().max(1000).optional().default(""),
  icon: z.string().trim().max(40).default("Network"),
  order: z.coerce.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const updateExperienceSchema = createExperienceSchema.partial();

export const reorderExperiencesSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
