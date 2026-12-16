import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { ResponsiveSettingsModel } from "./responsiveSettings.model.js";

export interface ResponsiveSettingsConfig {
  key: string;
  mobileMaxWidth: number;
  tabletMaxWidth: number;
  desktopMinWidth: number;
  tabletNavMode: "top-compact" | "top-full" | "bottom-nav";
  bottomNavEnabled: boolean;
  safeAreaPaddingEnabled: boolean;
  mobileHeroCompact: boolean;
  touchTargetMinPx: number;
}

export const DEFAULT_RESPONSIVE_SETTINGS: ResponsiveSettingsConfig = {
  key: "primary",
  mobileMaxWidth: 767,
  tabletMaxWidth: 1023,
  desktopMinWidth: 1024,
  tabletNavMode: "top-compact",
  bottomNavEnabled: true,
  safeAreaPaddingEnabled: true,
  mobileHeroCompact: true,
  touchTargetMinPx: 44,
};

export const responsiveSettingsRepo = new Repository<Record<string, unknown>>(
  ResponsiveSettingsModel,
  "responsiveSettingsConfig",
  [DEFAULT_RESPONSIVE_SETTINGS as unknown as Record<string, unknown>]
);

export async function getResponsiveSettings(): Promise<ResponsiveSettingsConfig> {
  const existing = await responsiveSettingsRepo.findOne({ key: "primary" });
  if (existing) {
    return {
      ...DEFAULT_RESPONSIVE_SETTINGS,
      ...(existing as unknown as Partial<ResponsiveSettingsConfig>),
      key: "primary",
    };
  }
  const created = await responsiveSettingsRepo.upsertOne(
    { key: "primary" },
    DEFAULT_RESPONSIVE_SETTINGS as unknown as Record<string, unknown>
  );
  return {
    ...DEFAULT_RESPONSIVE_SETTINGS,
    ...(created as unknown as Partial<ResponsiveSettingsConfig>),
    key: "primary",
  };
}

export async function updateResponsiveSettings(
  payload: Partial<ResponsiveSettingsConfig>,
  actorEmail?: string
): Promise<ResponsiveSettingsConfig> {
  const current = await getResponsiveSettings();
  const next: ResponsiveSettingsConfig = {
    ...current,
    ...payload,
    key: "primary",
  };
  if (next.mobileMaxWidth >= next.desktopMinWidth) {
    next.mobileMaxWidth = Math.max(480, next.desktopMinWidth - 1);
  }
  const updated = await responsiveSettingsRepo.upsertOne(
    { key: "primary" },
    next as unknown as Record<string, unknown>
  );
  await recordActivity(
    "Updated Responsive Settings",
    "ResponsiveSettings",
    actorEmail,
    "Updated viewport breakpoints"
  );
  return {
    ...DEFAULT_RESPONSIVE_SETTINGS,
    ...(updated as unknown as Partial<ResponsiveSettingsConfig>),
    key: "primary",
  };
}
