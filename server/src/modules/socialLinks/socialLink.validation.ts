import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

export const createSocialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().min(1).max(500).refine(isSafeHttpOrRelativeUrl, "Invalid URL"),
  icon: z.string().trim().max(40).default("Globe"),
  visible: z.boolean().default(true),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateSocialLinkSchema = createSocialLinkSchema.partial();
