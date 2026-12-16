import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";
import { updateNavbarSettingsSchema } from "../navbar/navbar.validation.js";

const COLOR_REGEX =
  /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|transparent|inherit)$/;

const safeColor = z
  .string()
  .trim()
  .max(60)
  .refine((val) => COLOR_REGEX.test(val), "Invalid CSS color format");

const safeLinkUrl = z
  .string()
  .trim()
  .min(1, "Link destination is required")
  .max(300)
  .refine(
    (val) => val.startsWith("#") || isSafeHttpOrRelativeUrl(val),
    "Invalid or unsafe URL"
  );

export const createMobileNavItemSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(24),
  href: safeLinkUrl,
  icon: z.string().trim().min(1).max(40).default("Compass"),
  isExternal: z.boolean().default(false),
  enabled: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(100).optional(),
});

export const updateMobileNavItemSchema = createMobileNavItemSchema.partial();

export const reorderMobileNavItemsSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1).max(80)).min(1),
});

export const updateNavigationSettingsSchema = z.object({
  desktop: updateNavbarSettingsSchema.optional(),
  mobileBottom: z
    .object({
      enabled: z.boolean().optional(),
      maxItems: z.coerce.number().int().min(2).max(6).optional(),
      activeItemOverride: z.string().trim().max(60).optional(),
      backgroundColor: safeColor.optional(),
      lightBackgroundColor: safeColor.optional(),
      transparency: z.coerce.number().min(0.2).max(1).optional(),
      blurIntensity: z.coerce.number().min(0).max(32).optional(),
      borderColor: safeColor.optional(),
      borderGlow: z.boolean().optional(),
      activeColor: safeColor.optional(),
      animation: z.enum(["spring", "slide", "glow", "none"]).optional(),
      iconSize: z.enum(["sm", "md", "lg"]).optional(),
      showLabels: z.boolean().optional(),
      height: z.coerce.number().int().min(50).max(80).optional(),
      bottomSpacing: z.coerce.number().int().min(0).max(32).optional(),
      safeAreaEnabled: z.boolean().optional(),
    })
    .optional(),
  breakpoints: z
    .object({
      desktopMinWidth: z.coerce.number().int().min(768).max(1440).optional(),
      mobileMaxWidth: z.coerce.number().int().min(420).max(1023).optional(),
      tabletBehavior: z.enum(["top-compact", "top-full", "bottom-nav"]).optional(),
      bottomNavVisibility: z.enum(["mobile-only", "mobile-and-tablet", "hidden"]).optional(),
    })
    .optional(),
});
