import { z } from "zod";

export const trackViewSchema = z.object({
  route: z.string().trim().min(1).max(120).default("/"),
});
