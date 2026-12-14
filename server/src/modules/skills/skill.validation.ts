import { z } from "zod";

export const createSkillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(80),
  group: z.enum(["technical", "business"]).default("technical"),
  description: z.string().trim().max(240).optional().default(""),
  level: z.coerce.number().int().min(0).max(100).default(85),
  icon: z.string().trim().max(40).default("Code2"),
  color: z.string().trim().max(40).default("text-blue-400"),
  published: z.boolean().default(true),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateSkillSchema = createSkillSchema.partial();

export const reorderSkillsSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
