import { z } from "zod";

export const createEducationSchema = z.object({
  degree: z.string().trim().min(2).max(160),
  school: z.string().trim().min(2).max(160),
  period: z.string().trim().max(80).optional().default(""),
  mascot: z.string().trim().max(12).optional().default("EDU"),
  achievements: z.array(z.string().trim().min(1).max(120)).default([]),
  order: z.coerce.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const updateEducationSchema = createEducationSchema.partial();
