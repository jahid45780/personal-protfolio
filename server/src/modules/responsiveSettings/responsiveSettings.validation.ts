import { z } from "zod";

export const updateResponsiveSettingsSchema = z.object({
  mobileMaxWidth: z.coerce.number().int().min(420).max(1023).optional(),
  tabletMaxWidth: z.coerce.number().int().min(600).max(1279).optional(),
  desktopMinWidth: z.coerce.number().int().min(768).max(1440).optional(),
  tabletNavMode: z.enum(["top-compact", "top-full", "bottom-nav"]).optional(),
  bottomNavEnabled: z.boolean().optional(),
  safeAreaPaddingEnabled: z.boolean().optional(),
  mobileHeroCompact: z.boolean().optional(),
  touchTargetMinPx: z.coerce.number().int().min(40).max(56).optional(),
});
