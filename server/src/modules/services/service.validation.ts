import { z } from "zod";

export const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(4).max(1500),
  icon: z.string().trim().max(40).default("Layers"),
  features: z.array(z.string().trim().min(1).max(200)).default([]),
  timeline: z.string().trim().max(80).optional().default(""),
  published: z.boolean().default(true),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateServiceSchema = createServiceSchema.partial();
