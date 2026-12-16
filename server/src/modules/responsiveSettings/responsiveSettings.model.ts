import mongoose, { Schema } from "mongoose";

const responsiveSettingsSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    mobileMaxWidth: { type: Number, default: 767 },
    tabletMaxWidth: { type: Number, default: 1023 },
    desktopMinWidth: { type: Number, default: 1024 },
    tabletNavMode: {
      type: String,
      enum: ["top-compact", "top-full", "bottom-nav"],
      default: "top-compact",
    },
    bottomNavEnabled: { type: Boolean, default: true },
    safeAreaPaddingEnabled: { type: Boolean, default: true },
    mobileHeroCompact: { type: Boolean, default: true },
    touchTargetMinPx: { type: Number, default: 44 },
  },
  { timestamps: true }
);

export const ResponsiveSettingsModel =
  mongoose.models.ResponsiveSettings ||
  mongoose.model("ResponsiveSettings", responsiveSettingsSchema);
