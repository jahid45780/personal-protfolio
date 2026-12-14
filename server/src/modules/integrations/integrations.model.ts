import mongoose, { Schema } from "mongoose";

const integrationsSchema = new Schema(
  {
    key: { type: String, default: "tracking", unique: true, index: true },
    facebookPixel: {
      enabled: { type: Boolean, default: false },
      pixelId: { type: String, default: "" },
      trackPageView: { type: Boolean, default: true },
      trackViewContent: { type: Boolean, default: true },
      trackContact: { type: Boolean, default: true },
      trackLead: { type: Boolean, default: true },
      lastTestedAt: { type: String, default: null },
      lastStatus: { type: String, enum: ["untested", "verified", "invalid"], default: "untested" },
    },
    googleTagManager: {
      enabled: { type: Boolean, default: false },
      containerId: { type: String, default: "" },
      trackPageViews: { type: Boolean, default: true },
      trackRouteChanges: { type: Boolean, default: true },
      trackContactSubmit: { type: Boolean, default: true },
      trackProjectViews: { type: Boolean, default: true },
      trackCtaClicks: { type: Boolean, default: true },
      trackResumeDownloads: { type: Boolean, default: true },
      lastTestedAt: { type: String, default: null },
      lastStatus: { type: String, enum: ["untested", "verified", "invalid"], default: "untested" },
    },
    consent: {
      requireConsent: { type: Boolean, default: true },
      bannerTitle: { type: String, default: "Privacy & Analytics Preferences" },
      bannerMessage: {
        type: String,
        default:
          "Optional analytics tags help measure portfolio performance without collecting form contents or personal secrets. You can change or withdraw consent anytime.",
      },
      acceptLabel: { type: String, default: "Accept Analytics" },
      declineLabel: { type: String, default: "Essential Only" },
    },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export const IntegrationsModel =
  mongoose.models.Integrations || mongoose.model("Integrations", integrationsSchema);
