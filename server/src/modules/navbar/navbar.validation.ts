import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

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

const safeOptionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine(isSafeHttpOrRelativeUrl, "Invalid or unsafe URL")
  .default("");

export const dropdownItemSchema = z.object({
  id: z.string().trim().min(1).max(60).optional(),
  label: z.string().trim().min(1).max(40),
  href: safeLinkUrl,
  isExternal: z.boolean().default(false),
  enabled: z.boolean().default(true),
});

export const createNavLinkSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  href: safeLinkUrl,
  icon: z.string().trim().max(40).optional().default("Compass"),
  isExternal: z.boolean().default(false),
  enabled: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(500).optional(),
  children: z.array(dropdownItemSchema).max(12).optional().default([]),
});

export const updateNavLinkSchema = createNavLinkSchema.partial();

export const reorderNavLinksSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1).max(80)).min(1),
});

export const updateNavbarSettingsSchema = z.object({
  enabled: z.boolean().optional(),
  logo: z
    .object({
      visible: z.boolean().optional(),
      text: z.string().trim().min(1).max(60).optional(),
      secondaryText: z.string().trim().max(60).optional(),
      imageUrl: safeOptionalUrl.optional(),
      link: safeLinkUrl.optional(),
      size: z.enum(["sm", "md", "lg"]).optional(),
      position: z.enum(["left", "center"]).optional(),
      typography: z.enum(["outfit", "display", "editorial", "mono"]).optional(),
      enable3D: z.boolean().optional(),
      enableAnimation: z.boolean().optional(),
    })
    .optional(),
  design: z
    .object({
      backgroundColor: safeColor.optional(),
      backgroundOpacity: z.coerce.number().min(0).max(1).optional(),
      blurIntensity: z.coerce.number().min(0).max(32).optional(),
      height: z.coerce.number().min(48).max(112).optional(),
      paddingX: z.coerce.number().min(8).max(64).optional(),
      borderStyle: z.enum(["none", "solid", "hairline"]).optional(),
      borderColor: safeColor.optional(),
      textColor: safeColor.optional(),
      hoverColor: safeColor.optional(),
      activeColor: safeColor.optional(),
      fontSize: z.coerce.number().min(12).max(20).optional(),
      linkSpacing: z.coerce.number().min(8).max(48).optional(),
      borderRadius: z.coerce.number().min(0).max(32).optional(),
      shadow: z.enum(["none", "sm", "md", "lg"]).optional(),
      floating: z.boolean().optional(),
    })
    .optional(),
  responsive: z
    .object({
      mobileMenuEnabled: z.boolean().optional(),
      mobileMenuStyle: z.enum(["drawer", "dropdown"]).optional(),
      mobileLogoSize: z.enum(["sm", "md", "lg"]).optional(),
      mobileLayout: z.enum(["stacked", "compact"]).optional(),
      mobileAnimation: z.enum(["slide", "fade", "none"]).optional(),
      tabletLayout: z.enum(["compact", "full"]).optional(),
    })
    .optional(),
  behavior: z
    .object({
      sticky: z.boolean().optional(),
      transparentAtTop: z.boolean().optional(),
      scrollBackground: z.boolean().optional(),
      activeHighlight: z.boolean().optional(),
      smoothScroll: z.boolean().optional(),
      scrollOffset: z.coerce.number().min(0).max(200).optional(),
      closeOnNavigate: z.boolean().optional(),
      animation: z.enum(["fade", "slide", "none"]).optional(),
    })
    .optional(),
  theme: z
    .object({
      darkBackground: safeColor.optional(),
      darkTextColor: safeColor.optional(),
      darkBorderColor: safeColor.optional(),
      darkAccentEffect: safeColor.optional(),
      lightBackground: safeColor.optional(),
      lightTextColor: safeColor.optional(),
      lightBorderColor: safeColor.optional(),
      lightAccentEffect: safeColor.optional(),
    })
    .optional(),
  threeD: z
    .object({
      enabled: z.boolean().optional(),
      backgroundAnimation: z.boolean().optional(),
      particlesVisible: z.boolean().optional(),
      intensity: z.coerce.number().min(0.1).max(2.5).optional(),
      blurIntensity: z.coerce.number().min(0).max(32).optional(),
      opacity: z.coerce.number().min(0.05).max(1).optional(),
      speed: z.coerce.number().min(0.1).max(2.5).optional(),
      hoverEffects: z.enum(["tilt", "glow", "magnetic", "none"]).optional(),
      activeIndicator: z.enum(["underline", "pill3d", "glow"]).optional(),
      floatingContainer: z.boolean().optional(),
    })
    .optional(),
});
