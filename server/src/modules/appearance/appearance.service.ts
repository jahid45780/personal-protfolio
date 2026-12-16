import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { AppearanceModel } from "./appearance.model.js";

export interface AppearanceConfig {
  key: string;
  defaultTheme: "dark" | "light";
  accentColor: string;
  secondaryAccentColor: string;
  animationsEnabled: boolean;
  mobile3DQuality: "auto" | "low" | "medium" | "high";
  mobileParticlesEnabled: boolean;
  glassBlurIntensity: number;
  reducedMotionFallback: "static" | "css-gradient";
}

export const DEFAULT_APPEARANCE_CONFIG: AppearanceConfig = {
  key: "primary",
  defaultTheme: "dark",
  accentColor: "#6366f1",
  secondaryAccentColor: "#38bdf8",
  animationsEnabled: true,
  mobile3DQuality: "auto",
  mobileParticlesEnabled: true,
  glassBlurIntensity: 16,
  reducedMotionFallback: "css-gradient",
};

export const appearanceRepo = new Repository<Record<string, unknown>>(
  AppearanceModel,
  "appearanceConfig",
  [DEFAULT_APPEARANCE_CONFIG as unknown as Record<string, unknown>]
);

export async function getAppearanceConfig(): Promise<AppearanceConfig> {
  const existing = await appearanceRepo.findOne({ key: "primary" });
  if (existing) {
    return {
      ...DEFAULT_APPEARANCE_CONFIG,
      ...(existing as unknown as Partial<AppearanceConfig>),
      key: "primary",
    };
  }
  const created = await appearanceRepo.upsertOne(
    { key: "primary" },
    DEFAULT_APPEARANCE_CONFIG as unknown as Record<string, unknown>
  );
  return {
    ...DEFAULT_APPEARANCE_CONFIG,
    ...(created as unknown as Partial<AppearanceConfig>),
    key: "primary",
  };
}

export async function updateAppearanceConfig(
  payload: Partial<AppearanceConfig>,
  actorEmail?: string
): Promise<AppearanceConfig> {
  const current = await getAppearanceConfig();
  const next: AppearanceConfig = {
    ...current,
    ...payload,
    key: "primary",
  };
  const updated = await appearanceRepo.upsertOne(
    { key: "primary" },
    next as unknown as Record<string, unknown>
  );
  await recordActivity("Updated Appearance", "Appearance", actorEmail, "Updated appearance settings");
  return {
    ...DEFAULT_APPEARANCE_CONFIG,
    ...(updated as unknown as Partial<AppearanceConfig>),
    key: "primary",
  };
}
