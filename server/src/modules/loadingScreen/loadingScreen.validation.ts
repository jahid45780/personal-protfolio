import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const COLOR_REGEX =
  /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;

const safeColor = z
  .string()
  .trim()
  .max(60)
  .refine((val) => COLOR_REGEX.test(val), "Invalid CSS color format");

const safeOptionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine(isSafeHttpOrRelativeUrl, "Invalid or unsafe image URL");

export const updateLoadingScreenSchema = z.object({
  enabled: z.boolean().optional(),
  displayPolicy: z
    .enum(["first-visit", "every-session", "every-visit", "disabled"])
    .optional(),
  logoText: z.string().trim().min(1).max(32).optional(),
  logoImageUrl: safeOptionalUrl.optional(),
  brandName: z.string().trim().min(1).max(80).optional(),
  welcomeText: z.string().trim().min(1).max(160).optional(),
  backgroundColor: safeColor.optional(),
  primaryAccentColor: safeColor.optional(),
  secondaryAccentColor: safeColor.optional(),
  enable3DAnimation: z.boolean().optional(),
  enableParticles: z.boolean().optional(),
  animationSpeed: z.coerce.number().min(0.3).max(2.5).optional(),
  animationIntensity: z.coerce.number().min(0.2).max(2).optional(),
  showProgressIndicator: z.boolean().optional(),
  showPercentage: z.boolean().optional(),
  minDisplayDurationMs: z.coerce.number().int().min(500).max(5000).optional(),
  maxLoadingTimeoutMs: z.coerce.number().int().min(1500).max(10000).optional(),
  exitTransition: z.enum(["fade-scale", "curtain-up", "dissolve"]).optional(),
  mobileQuality: z.enum(["auto", "low", "medium", "high"]).optional(),
  reducedMotionBehavior: z.enum(["skip", "minimal-fade"]).optional(),
});
