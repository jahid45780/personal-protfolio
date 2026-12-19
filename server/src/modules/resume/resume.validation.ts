import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

export const updateResumeSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  fileUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
    .optional(),
  fileName: z.string().trim().max(120).optional(),
  isVisible: z.boolean().optional(),
  downloadPreference: z.enum(["pdf", "docx", "both"]).optional(),
});
