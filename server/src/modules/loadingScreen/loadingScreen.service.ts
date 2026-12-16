import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { LoadingScreenModel } from "./loadingScreen.model.js";

export interface LoadingScreenConfig {
  key: string;
  enabled: boolean;
  displayPolicy: "first-visit" | "every-session" | "every-visit" | "disabled";
  logoText: string;
  logoImageUrl: string;
  brandName: string;
  welcomeText: string;
  backgroundColor: string;
  primaryAccentColor: string;
  secondaryAccentColor: string;
  enable3DAnimation: boolean;
  enableParticles: boolean;
  animationSpeed: number;
  animationIntensity: number;
  showProgressIndicator: boolean;
  showPercentage: boolean;
  minDisplayDurationMs: number;
  maxLoadingTimeoutMs: number;
  exitTransition: "fade-scale" | "curtain-up" | "dissolve";
  mobileQuality: "auto" | "low" | "medium" | "high";
  reducedMotionBehavior: "skip" | "minimal-fade";
}

export const DEFAULT_LOADING_SCREEN_CONFIG: LoadingScreenConfig = {
  key: "primary",
  enabled: true,
  displayPolicy: "first-visit",
  logoText: "JAHID",
  logoImageUrl: "",
  brandName: "MD Jahid Hossain",
  welcomeText: "Welcome to My Digital World",
  backgroundColor: "#04060e",
  primaryAccentColor: "#6366f1",
  secondaryAccentColor: "#38bdf8",
  enable3DAnimation: true,
  enableParticles: true,
  animationSpeed: 1,
  animationIntensity: 1,
  showProgressIndicator: true,
  showPercentage: true,
  minDisplayDurationMs: 1900,
  maxLoadingTimeoutMs: 4500,
  exitTransition: "fade-scale",
  mobileQuality: "auto",
  reducedMotionBehavior: "minimal-fade",
};

export const loadingScreenRepo = new Repository<Record<string, unknown>>(
  LoadingScreenModel,
  "loadingScreenConfig",
  [DEFAULT_LOADING_SCREEN_CONFIG as unknown as Record<string, unknown>]
);

function withDefaults(raw: Partial<LoadingScreenConfig>): LoadingScreenConfig {
  return {
    ...DEFAULT_LOADING_SCREEN_CONFIG,
    ...raw,
    key: "primary",
  };
}

export async function getLoadingScreenConfig(): Promise<LoadingScreenConfig> {
  const existing = await loadingScreenRepo.findOne({ key: "primary" });
  if (existing) {
    return withDefaults(existing as unknown as Partial<LoadingScreenConfig>);
  }
  const created = await loadingScreenRepo.upsertOne(
    { key: "primary" },
    DEFAULT_LOADING_SCREEN_CONFIG as unknown as Record<string, unknown>
  );
  return withDefaults(created as unknown as Partial<LoadingScreenConfig>);
}

export async function updateLoadingScreenConfig(
  payload: Partial<LoadingScreenConfig>,
  actorEmail?: string
): Promise<LoadingScreenConfig> {
  const current = await getLoadingScreenConfig();
  const next: LoadingScreenConfig = {
    ...current,
    ...payload,
    key: "primary",
  };
  if (next.maxLoadingTimeoutMs < next.minDisplayDurationMs + 400) {
    next.maxLoadingTimeoutMs = Math.min(10000, next.minDisplayDurationMs + 800);
  }
  const updated = await loadingScreenRepo.upsertOne(
    { key: "primary" },
    next as unknown as Record<string, unknown>
  );
  await recordActivity(
    "Updated Loading Screen",
    "Appearance",
    actorEmail,
    `Policy: ${next.displayPolicy}, Enabled: ${next.enabled}`
  );
  return withDefaults(updated as unknown as Partial<LoadingScreenConfig>);
}
