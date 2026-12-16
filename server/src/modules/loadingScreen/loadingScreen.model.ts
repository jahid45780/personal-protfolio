import mongoose, { Schema } from "mongoose";

const loadingScreenSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    enabled: { type: Boolean, default: true },
    displayPolicy: {
      type: String,
      enum: ["first-visit", "every-session", "every-visit", "disabled"],
      default: "first-visit",
    },
    logoText: { type: String, default: "JAHID" },
    logoImageUrl: { type: String, default: "" },
    brandName: { type: String, default: "MD Jahid Hossain" },
    welcomeText: { type: String, default: "Welcome to My Digital World" },
    backgroundColor: { type: String, default: "#04060e" },
    primaryAccentColor: { type: String, default: "#6366f1" },
    secondaryAccentColor: { type: String, default: "#38bdf8" },
    enable3DAnimation: { type: Boolean, default: true },
    enableParticles: { type: Boolean, default: true },
    animationSpeed: { type: Number, default: 1 },
    animationIntensity: { type: Number, default: 1 },
    showProgressIndicator: { type: Boolean, default: true },
    showPercentage: { type: Boolean, default: true },
    minDisplayDurationMs: { type: Number, default: 1900 },
    maxLoadingTimeoutMs: { type: Number, default: 4500 },
    exitTransition: {
      type: String,
      enum: ["fade-scale", "curtain-up", "dissolve"],
      default: "fade-scale",
    },
    mobileQuality: {
      type: String,
      enum: ["auto", "low", "medium", "high"],
      default: "auto",
    },
    reducedMotionBehavior: {
      type: String,
      enum: ["skip", "minimal-fade"],
      default: "minimal-fade",
    },
  },
  { timestamps: true }
);

export const LoadingScreenModel =
  mongoose.models.LoadingScreen ||
  mongoose.model("LoadingScreen", loadingScreenSchema);
