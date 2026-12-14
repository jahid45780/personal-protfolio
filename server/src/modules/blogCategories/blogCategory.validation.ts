import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;

export const createBlogCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(300).optional().default(""),
  imageUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid image URL")
    .optional()
    .default(""),
  color: z
    .string()
    .trim()
    .refine((v) => !v || COLOR_REGEX.test(v), "Invalid hex color")
    .optional()
    .default("#6366f1"),
  enabled: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).optional().default(0),
});

export const updateBlogCategorySchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(300).optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid image URL")
    .optional(),
  color: z
    .string()
    .trim()
    .refine((v) => !v || COLOR_REGEX.test(v), "Invalid hex color")
    .optional(),
  enabled: z.boolean().optional(),
  order: z.coerce.number().int().min(0).optional(),
});

export const reorderBlogCategoriesSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
