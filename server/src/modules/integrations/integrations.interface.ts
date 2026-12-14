export interface FacebookPixelConfig {
  enabled: boolean;
  pixelId: string;
  trackPageView: boolean;
  trackViewContent: boolean;
  trackContact: boolean;
  trackLead: boolean;
  lastTestedAt: string | null;
  lastStatus: "untested" | "verified" | "invalid";
}

export interface GoogleTagManagerConfig {
  enabled: boolean;
  containerId: string;
  trackPageViews: boolean;
  trackRouteChanges: boolean;
  trackContactSubmit: boolean;
  trackProjectViews: boolean;
  trackCtaClicks: boolean;
  trackResumeDownloads: boolean;
  lastTestedAt: string | null;
  lastStatus: "untested" | "verified" | "invalid";
}

export interface ConsentSettingsConfig {
  requireConsent: boolean;
  bannerTitle: string;
  bannerMessage: string;
  acceptLabel: string;
  declineLabel: string;
}

export interface IntegrationsConfigData {
  key: string;
  facebookPixel: FacebookPixelConfig;
  googleTagManager: GoogleTagManagerConfig;
  consent: ConsentSettingsConfig;
  updatedBy?: string;
}
