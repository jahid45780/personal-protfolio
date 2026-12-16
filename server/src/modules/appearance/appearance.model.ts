import mongoose, { Schema } from "mongoose";

const appearanceSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    defaultTheme: { type: String, enum: ["dark", "light"], default: "dark" },
    accentColor: { type: String, default: "#6366f1" },
    secondaryAccentColor: { type: String, default: "#38bdf8" },
    animationsEnabled: { type: Boolean, default: true },
    mobile3DQuality: {
      type: String,
      enum: ["auto", "low", "medium", "high"],
      default: "auto",
    },
    mobileParticlesEnabled: { type: Boolean, default: true },
    glassBlurIntensity: { type: Number, default: 16 },
    reducedMotionFallback: {
      type: String,
      enum: ["static", "css-gradient"],
      default: "css-gradient",
    },
  },
  { timestamps: true }
);

export const AppearanceModel =
  mongoose.models.AppearanceConfig ||
  mongoose.model("AppearanceConfig", appearanceSchema);
