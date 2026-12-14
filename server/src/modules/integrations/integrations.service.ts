import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { IntegrationsConfigData } from "./integrations.interface.js";
import { IntegrationsModel } from "./integrations.model.js";
import { FB_PIXEL_ID_REGEX, GTM_CONTAINER_ID_REGEX } from "./integrations.validation.js";

export const DEFAULT_INTEGRATIONS: IntegrationsConfigData = {
  key: "tracking",
  facebookPixel: {
    enabled: false,
    pixelId: "",
    trackPageView: true,
    trackViewContent: true,
    trackContact: true,
    trackLead: true,
    lastTestedAt: null,
    lastStatus: "untested",
  },
  googleTagManager: {
    enabled: false,
    containerId: "",
    trackPageViews: true,
    trackRouteChanges: true,
    trackContactSubmit: true,
    trackProjectViews: true,
    trackCtaClicks: true,
    trackResumeDownloads: true,
    lastTestedAt: null,
    lastStatus: "untested",
  },
  consent: {
    requireConsent: true,
    bannerTitle: "Privacy & Analytics Preferences",
    bannerMessage:
      "Optional analytics tags help measure portfolio performance without collecting form contents or personal secrets. You can change or withdraw consent anytime.",
    acceptLabel: "Accept Analytics",
    declineLabel: "Essential Only",
  },
  updatedBy: "",
};

export const integrationsRepo = new Repository<Record<string, unknown>>(
  IntegrationsModel,
  "integrations",
  [DEFAULT_INTEGRATIONS as unknown as Record<string, unknown>]
);

async function getOrCreateDoc(): Promise<
  IntegrationsConfigData & { _id?: string; updatedAt?: string }
> {
  const existing = await integrationsRepo.findOne({ key: "tracking" });
  if (existing) {
    return existing as unknown as IntegrationsConfigData & { _id?: string; updatedAt?: string };
  }
  const created = await integrationsRepo.upsertOne(
    { key: "tracking" },
    DEFAULT_INTEGRATIONS as unknown as Record<string, unknown>
  );
  return created as unknown as IntegrationsConfigData & { _id?: string; updatedAt?: string };
}

export async function getPublicIntegrations() {
  const doc = await getOrCreateDoc();
  const fbValid =
    Boolean(doc.facebookPixel?.enabled) &&
    FB_PIXEL_ID_REGEX.test(doc.facebookPixel?.pixelId || "");
  const gtmValid =
    Boolean(doc.googleTagManager?.enabled) &&
    GTM_CONTAINER_ID_REGEX.test(doc.googleTagManager?.containerId || "");

  return {
    consent: doc.consent || DEFAULT_INTEGRATIONS.consent,
    facebookPixel: fbValid
      ? {
          enabled: true,
          pixelId: doc.facebookPixel.pixelId,
          trackPageView: doc.facebookPixel.trackPageView,
          trackViewContent: doc.facebookPixel.trackViewContent,
          trackContact: doc.facebookPixel.trackContact,
          trackLead: doc.facebookPixel.trackLead,
        }
      : {
          enabled: false,
          pixelId: "",
          trackPageView: false,
          trackViewContent: false,
          trackContact: false,
          trackLead: false,
        },
    googleTagManager: gtmValid
      ? {
          enabled: true,
          containerId: doc.googleTagManager.containerId.toUpperCase(),
          trackPageViews: doc.googleTagManager.trackPageViews,
          trackRouteChanges: doc.googleTagManager.trackRouteChanges,
          trackContactSubmit: doc.googleTagManager.trackContactSubmit,
          trackProjectViews: doc.googleTagManager.trackProjectViews,
          trackCtaClicks: doc.googleTagManager.trackCtaClicks,
          trackResumeDownloads: doc.googleTagManager.trackResumeDownloads,
        }
      : {
          enabled: false,
          containerId: "",
          trackPageViews: false,
          trackRouteChanges: false,
          trackContactSubmit: false,
          trackProjectViews: false,
          trackCtaClicks: false,
          trackResumeDownloads: false,
        },
  };
}

export async function getAdminIntegrations() {
  return getOrCreateDoc();
}

export async function updateIntegrations(
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const current = await getOrCreateDoc();
  const nextFb = payload.facebookPixel
    ? { ...current.facebookPixel, ...(payload.facebookPixel as Record<string, unknown>) }
    : current.facebookPixel;
  const nextGtm = payload.googleTagManager
    ? { ...current.googleTagManager, ...(payload.googleTagManager as Record<string, unknown>) }
    : current.googleTagManager;
  const nextConsent = payload.consent
    ? { ...current.consent, ...(payload.consent as Record<string, unknown>) }
    : current.consent;

  if (nextFb.enabled && !FB_PIXEL_ID_REGEX.test(nextFb.pixelId || "")) {
    throw new ApiError(400, "Valid numeric Facebook Pixel ID required before enabling");
  }
  if (nextGtm.enabled && !GTM_CONTAINER_ID_REGEX.test(nextGtm.containerId || "")) {
    throw new ApiError(400, "Valid GTM Container ID (GTM-XXXXXXX) required before enabling");
  }

  if (nextGtm.containerId) {
    nextGtm.containerId = nextGtm.containerId.toUpperCase();
  }

  const updated = await integrationsRepo.upsertOne(
    { key: "tracking" },
    {
      key: "tracking",
      facebookPixel: nextFb,
      googleTagManager: nextGtm,
      consent: nextConsent,
      updatedBy: actorEmail || "admin",
    }
  );

  await recordActivity(
    "Updated Integrations",
    "Analytics & Tracking",
    actorEmail,
    `FB Pixel: ${nextFb.enabled ? "ON" : "OFF"} · GTM: ${nextGtm.enabled ? "ON" : "OFF"}`
  );

  return updated;
}

export async function testIntegration(
  provider: "facebookPixel" | "googleTagManager" | "all",
  actorEmail?: string
) {
  const current = await getOrCreateDoc();
  const now = new Date().toISOString();

  const fbValid = FB_PIXEL_ID_REGEX.test(current.facebookPixel.pixelId || "");
  const gtmValid = GTM_CONTAINER_ID_REGEX.test(current.googleTagManager.containerId || "");

  const nextFb = { ...current.facebookPixel };
  const nextGtm = { ...current.googleTagManager };

  if (provider === "facebookPixel" || provider === "all") {
    nextFb.lastTestedAt = now;
    nextFb.lastStatus = fbValid ? "verified" : "invalid";
  }

  if (provider === "googleTagManager" || provider === "all") {
    nextGtm.lastTestedAt = now;
    nextGtm.lastStatus = gtmValid ? "verified" : "invalid";
  }

  const updated = await integrationsRepo.upsertOne(
    { key: "tracking" },
    {
      facebookPixel: nextFb,
      googleTagManager: nextGtm,
      updatedBy: actorEmail || current.updatedBy || "admin",
    }
  );

  await recordActivity(
    "Tested Tracking Integration",
    "Analytics & Tracking",
    actorEmail,
    `${provider} verified at ${now}`
  );

  return {
    config: updated,
    checks: {
      facebookPixel: {
        configured: fbValid,
        enabled: Boolean(nextFb.enabled),
        status: nextFb.lastStatus,
        activeEvents: [
          nextFb.trackPageView && "PageView",
          nextFb.trackViewContent && "ViewContent",
          nextFb.trackContact && "Contact",
          nextFb.trackLead && "Lead",
        ].filter(Boolean),
        message: !nextFb.pixelId
          ? "No Facebook Pixel ID entered yet."
          : fbValid
          ? nextFb.enabled
            ? "Pixel ID format verified and ready for consent-gated browser initialization."
            : "Pixel ID format is valid, currently paused (disabled)."
          : "Invalid Pixel ID format (expected 8-20 numeric digits).",
      },
      googleTagManager: {
        configured: gtmValid,
        enabled: Boolean(nextGtm.enabled),
        status: nextGtm.lastStatus,
        activeEvents: [
          nextGtm.trackPageViews && "page_view",
          nextGtm.trackRouteChanges && "spa_route_change",
          nextGtm.trackContactSubmit && "contact_submit",
          nextGtm.trackProjectViews && "project_view",
          nextGtm.trackCtaClicks && "cta_click",
          nextGtm.trackResumeDownloads && "resume_download",
        ].filter(Boolean),
        message: !nextGtm.containerId
          ? "No GTM Container ID entered yet."
          : gtmValid
          ? nextGtm.enabled
            ? "GTM Container ID verified and ready for consent-gated dataLayer tracking."
            : "GTM Container ID is valid, currently paused (disabled)."
          : "Invalid GTM Container ID format (expected GTM-XXXXXXX).",
      },
    },
  };
}
