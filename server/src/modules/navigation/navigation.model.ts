import mongoose, { Schema } from "mongoose";

const mobileNavItemSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    href: { type: String, required: true },
    icon: { type: String, default: "Home" },
    isExternal: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const navigationConfigSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    mobileBottom: {
      enabled: { type: Boolean, default: true },
      items: { type: [mobileNavItemSchema], default: [] },
      maxItems: { type: Number, default: 5 },
      activeItemOverride: { type: String, default: "" },
      backgroundColor: { type: String, default: "#080c18" },
      lightBackgroundColor: { type: String, default: "#ffffff" },
      transparency: { type: Number, default: 0.86 },
      blurIntensity: { type: Number, default: 18 },
      borderColor: { type: String, default: "rgba(129, 140, 248, 0.34)" },
      borderGlow: { type: Boolean, default: true },
      activeColor: { type: String, default: "#818cf8" },
      animation: {
        type: String,
        enum: ["spring", "slide", "glow", "none"],
        default: "spring",
      },
      iconSize: { type: String, enum: ["sm", "md", "lg"], default: "md" },
      showLabels: { type: Boolean, default: true },
      height: { type: Number, default: 62 },
      bottomSpacing: { type: Number, default: 12 },
      safeAreaEnabled: { type: Boolean, default: true },
    },
    breakpoints: {
      desktopMinWidth: { type: Number, default: 1024 },
      mobileMaxWidth: { type: Number, default: 767 },
      tabletBehavior: {
        type: String,
        enum: ["top-compact", "top-full", "bottom-nav"],
        default: "top-compact",
      },
      bottomNavVisibility: {
        type: String,
        enum: ["mobile-only", "mobile-and-tablet", "hidden"],
        default: "mobile-only",
      },
    },
  },
  { timestamps: true }
);

export const NavigationConfigModel =
  mongoose.models.NavigationConfig ||
  mongoose.model("NavigationConfig", navigationConfigSchema);
