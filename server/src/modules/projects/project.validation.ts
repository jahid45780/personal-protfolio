import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const safeUrl = z
  .string()
  .trim()
  .refine((val) => isSafeHttpOrRelativeUrl(val), "Invalid or unsafe URL")
  .optional()
  .default("");

export const createProjectSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(4).max(2000),
  overview: z.string().trim().max(2000).optional().default(""),
  businessProblem: z.string().trim().max(1500).optional().default(""),
  proposedSolution: z.string().trim().max(1500).optional().default(""),
  technicalArchitecture: z.string().trim().max(1500).optional().default(""),
  businessValue: z.string().trim().max(1000).optional().default(""),
  keyFeatures: z.array(z.string().trim().min(1).max(200)).optional().default([]),
  type: z.enum(["frontend", "backend", "fullstack"]).default("frontend"),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
  api: z.array(z.string().trim().min(1).max(120)).default([]),
  links: z
    .object({
      github: safeUrl,
      githubServer: safeUrl,
      demo: safeUrl,
    })
    .default({ github: "", githubServer: "", demo: "" }),
  image: safeUrl,
  gallery: z.array(z.string().trim().refine(isSafeHttpOrRelativeUrl)).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateProjectSchema = createProjectSchema.partial();

export const reorderProjectsSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
