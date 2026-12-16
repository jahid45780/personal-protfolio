import { z } from "zod";

const COLOR_REGEX =
  /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;

const safeColor = z
  .string()
  .trim()
  .max(60)
  .refine((val) => COLOR_REGEX.test(val), "Invalid CSS color format");

export const updateAppearanceSchema = z.object({
  defaultTheme: z.enum(["dark", "light"]).optional(),
  accentColor: safeColor.optional(),
  secondaryAccentColor: safeColor.optional(),
  animationsEnabled: z.boolean().optional(),
  mobile3DQuality: z.enum(["auto", "low", "medium", "high"]).optional(),
  mobileParticlesEnabled: z.boolean().optional(),
  glassBlurIntensity: z.coerce.number().int().min(0).max(32).optional(),
  reducedMotionFallback: z.enum(["static", "css-gradient"]).optional(),
});
