import mongoose, { Schema } from "mongoose";

const navDropdownSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    href: { type: String, required: true },
    isExternal: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const navLinkSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    href: { type: String, required: true },
    icon: { type: String, default: "Compass" },
    isExternal: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    children: { type: [navDropdownSchema], default: [] },
  },
  { _id: false }
);

const navbarConfigSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    enabled: { type: Boolean, default: true },
    logo: {
      visible: { type: Boolean, default: true },
      text: { type: String, default: "JAHID" },
      secondaryText: { type: String, default: "HOSSAIN" },
      imageUrl: { type: String, default: "" },
      link: { type: String, default: "/" },
      size: { type: String, enum: ["sm", "md", "lg"], default: "md" },
      position: { type: String, enum: ["left", "center"], default: "left" },
      typography: {
        type: String,
        enum: ["outfit", "display", "editorial", "mono"],
        default: "outfit",
      },
      enable3D: { type: Boolean, default: true },
      enableAnimation: { type: Boolean, default: true },
    },
    links: { type: [navLinkSchema], default: [] },
    design: {
      backgroundColor: { type: String, default: "#070912" },
      backgroundOpacity: { type: Number, default: 0.72 },
      blurIntensity: { type: Number, default: 16 },
      height: { type: Number, default: 68 },
      paddingX: { type: Number, default: 24 },
      borderStyle: { type: String, enum: ["none", "solid", "hairline"], default: "hairline" },
      borderColor: { type: String, default: "rgba(148, 163, 184, 0.18)" },
      textColor: { type: String, default: "#cbd5e1" },
      hoverColor: { type: String, default: "#818cf8" },
      activeColor: { type: String, default: "#6366f1" },
      fontSize: { type: Number, default: 14 },
      linkSpacing: { type: Number, default: 24 },
      borderRadius: { type: Number, default: 18 },
      shadow: { type: String, enum: ["none", "sm", "md", "lg"], default: "md" },
      floating: { type: Boolean, default: true },
    },
    responsive: {
      mobileMenuEnabled: { type: Boolean, default: true },
      mobileMenuStyle: { type: String, enum: ["drawer", "dropdown"], default: "dropdown" },
      mobileLogoSize: { type: String, enum: ["sm", "md", "lg"], default: "sm" },
      mobileLayout: { type: String, enum: ["stacked", "compact"], default: "stacked" },
      mobileAnimation: { type: String, enum: ["slide", "fade", "none"], default: "slide" },
      tabletLayout: { type: String, enum: ["compact", "full"], default: "compact" },
    },
    behavior: {
      sticky: { type: Boolean, default: true },
      transparentAtTop: { type: Boolean, default: true },
      scrollBackground: { type: Boolean, default: true },
      activeHighlight: { type: Boolean, default: true },
      smoothScroll: { type: Boolean, default: true },
      scrollOffset: { type: Number, default: 84 },
      closeOnNavigate: { type: Boolean, default: true },
      animation: { type: String, enum: ["fade", "slide", "none"], default: "slide" },
    },
    theme: {
      darkBackground: { type: String, default: "#070912" },
      darkTextColor: { type: String, default: "#e2e8f0" },
      darkBorderColor: { type: String, default: "rgba(148, 163, 184, 0.18)" },
      darkAccentEffect: { type: String, default: "#818cf8" },
      lightBackground: { type: String, default: "#ffffff" },
      lightTextColor: { type: String, default: "#0f172a" },
      lightBorderColor: { type: String, default: "rgba(15, 23, 42, 0.1)" },
      lightAccentEffect: { type: String, default: "#4f46e5" },
    },
    threeD: {
      enabled: { type: Boolean, default: true },
      backgroundAnimation: { type: Boolean, default: true },
      particlesVisible: { type: Boolean, default: true },
      intensity: { type: Number, default: 1 },
      blurIntensity: { type: Number, default: 14 },
      opacity: { type: Number, default: 0.72 },
      speed: { type: Number, default: 1 },
      hoverEffects: {
        type: String,
        enum: ["tilt", "glow", "magnetic", "none"],
        default: "tilt",
      },
      activeIndicator: {
        type: String,
        enum: ["underline", "pill3d", "glow"],
        default: "underline",
      },
      floatingContainer: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const NavbarConfigModel =
  mongoose.models.NavbarConfig || mongoose.model("NavbarConfig", navbarConfigSchema);
