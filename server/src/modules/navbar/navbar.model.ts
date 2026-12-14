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
    logo: {
      visible: { type: Boolean, default: true },
      text: { type: String, default: "Jahid Hossain" },
      imageUrl: { type: String, default: "" },
      link: { type: String, default: "/" },
      size: { type: String, enum: ["sm", "md", "lg"], default: "md" },
      position: { type: String, enum: ["left", "center"], default: "left" },
    },
    links: { type: [navLinkSchema], default: [] },
    design: {
      backgroundColor: { type: String, default: "#070912" },
      backgroundOpacity: { type: Number, default: 0.72 },
      blurIntensity: { type: Number, default: 14 },
      height: { type: Number, default: 64 },
      paddingX: { type: Number, default: 24 },
      borderStyle: { type: String, enum: ["none", "solid", "hairline"], default: "hairline" },
      borderColor: { type: String, default: "rgba(148, 163, 184, 0.16)" },
      textColor: { type: String, default: "#cbd5e1" },
      hoverColor: { type: String, default: "#38bdf8" },
      activeColor: { type: String, default: "#60a5fa" },
      fontSize: { type: Number, default: 14 },
      linkSpacing: { type: Number, default: 24 },
      borderRadius: { type: Number, default: 0 },
      shadow: { type: String, enum: ["none", "sm", "md", "lg"], default: "sm" },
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
      scrollOffset: { type: Number, default: 72 },
      closeOnNavigate: { type: Boolean, default: true },
      animation: { type: String, enum: ["fade", "slide", "none"], default: "fade" },
    },
    theme: {
      darkBackground: { type: String, default: "#070912" },
      darkTextColor: { type: String, default: "#e2e8f0" },
      darkBorderColor: { type: String, default: "rgba(148, 163, 184, 0.16)" },
      darkAccentEffect: { type: String, default: "#38bdf8" },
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
      blurIntensity: { type: Number, default: 12 },
      opacity: { type: Number, default: 0.72 },
      speed: { type: Number, default: 1 },
    },
  },
  { timestamps: true }
);

export const NavbarConfigModel =
  mongoose.models.NavbarConfig || mongoose.model("NavbarConfig", navbarConfigSchema);
