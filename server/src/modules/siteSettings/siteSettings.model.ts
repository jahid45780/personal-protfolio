import mongoose, { Schema } from "mongoose";

const sectionVisibilitySchema = new Schema(
  {
    visible: { type: Boolean, default: true },
    showOnDesktop: { type: Boolean, default: true },
    showOnMobile: { type: Boolean, default: true },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, index: true },
    siteName: { type: String, default: "Jahid Hossain" },
    logoText: { type: String, default: "Jahid Hossain" },
    logoUrl: { type: String, default: "" },
    faviconUrl: { type: String, default: "" },
    defaultTheme: { type: String, enum: ["dark", "light"], default: "dark" },
    accentColor: { type: String, default: "#6366f1" },
    fontDisplay: { type: String, default: "Outfit" },
    fontBody: { type: String, default: "Plus Jakarta Sans" },
    animationsEnabled: { type: Boolean, default: true },
    contactEmail: { type: String, default: "mdjahidhossain22233@gmail.com" },
    contactLocation: { type: String, default: "Dhaka, Bangladesh" },
    footerText: { type: String, default: "" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    branding: {
      primaryTitle: {
        type: String,
        default: "Full Stack Developer & Business Development Manager",
      },
      tagline: {
        type: String,
        default: "Building Scalable Digital Solutions. Driving Business Growth.",
      },
      positioning: {
        type: String,
        default:
          "A technology-driven professional combining full-stack development expertise with business development, strategic thinking, client relationship management, and digital growth.",
      },
    },
    hero: {
      badgeText: { type: String, default: "" },
      greeting: { type: String, default: "Hello" },
      headingPrefix: { type: String, default: "I'm" },
      profileName: { type: String, default: "Jahid Hossain" },
      professionalTitle: {
        type: String,
        default: "Full Stack Developer & Business Development Manager",
      },
      headline: {
        type: String,
        default: "Building Digital Experiences. Empowering Business Growth.",
      },
      subtitle: { type: String, default: "" },
      animatedWords: { type: [String], default: [] },
      roleIndicators: { type: [String], default: [] },
      availabilityText: { type: String, default: "" },
      isAvailable: { type: Boolean, default: true },
      primaryCtaLabel: { type: String, default: "Explore My Work" },
      primaryCtaUrl: { type: String, default: "/projects" },
      secondaryCtaLabel: { type: String, default: "Let's Discuss a Project" },
      secondaryCtaUrl: { type: String, default: "/contact" },
      profileImage: { type: String, default: "" },
      enable3DHero: { type: Boolean, default: true },
      hero3DIntensity: { type: Number, default: 1 },
      codeSnippet: { type: String, default: "" },
    },
    about: {
      heading: { type: String, default: "Where Full Stack Engineering Meets Business Strategy" },
      biography: { type: String, default: "" },
      description: { type: String, default: "" },
      profileImage: { type: String, default: "" },
      cvLabel: { type: String, default: "Download Resume PDF" },
      technicalExpertiseTitle: { type: String, default: "Technical Expertise" },
      technicalExpertise: { type: [String], default: [] },
      businessExpertiseTitle: { type: String, default: "Business Development" },
      businessExpertise: { type: [String], default: [] },
      stats: {
        type: [
          {
            label: { type: String, required: true },
            value: { type: String, required: true },
          },
        ],
        default: [],
      },
      techBadges: {
        type: [
          {
            name: { type: String, required: true },
            imageUrl: { type: String, default: "" },
          },
        ],
        default: [],
      },
    },
    strategyHighlights: {
      enabled: { type: Boolean, default: true },
      kicker: { type: String, default: "Strategic Value" },
      heading: { type: String, default: "Technology Meets Business Strategy" },
      subtitle: { type: String, default: "" },
      items: {
        type: [
          {
            id: { type: String, required: true },
            title: { type: String, required: true },
            description: { type: String, required: true },
            outcome: { type: String, default: "" },
            icon: { type: String, default: "Lightbulb" },
            enabled: { type: Boolean, default: true },
            order: { type: Number, default: 0 },
          },
        ],
        default: [],
      },
    },
    contact: {
      kicker: { type: String, default: "Start a Conversation" },
      heading: { type: String, default: "Have a Business Idea or a Project in Mind?" },
      description: { type: String, default: "" },
      ctaText: { type: String, default: "Let's Build Something Valuable Together." },
      submitLabel: { type: String, default: "Send Message" },
    },
    sections: {
      hero: { type: sectionVisibilitySchema, default: () => ({}) },
      about: { type: sectionVisibilitySchema, default: () => ({}) },
      strategyHighlights: { type: sectionVisibilitySchema, default: () => ({}) },
      featuredProjects: { type: sectionVisibilitySchema, default: () => ({}) },
      services: { type: sectionVisibilitySchema, default: () => ({}) },
      testimonials: { type: sectionVisibilitySchema, default: () => ({}) },
      latestBlog: { type: sectionVisibilitySchema, default: () => ({}) },
    },
    footer: {
      isVisible: { type: Boolean, default: true },
      showAdminPortalLink: { type: Boolean, default: true },
      adminPortalLabel: { type: String, default: "Admin Portal" },
      adminPortalPosition: { type: String, enum: ["left", "center", "right"], default: "right" },
    },
    company: {
      enabled: { type: Boolean, default: true },
      companyName: { type: String, default: "DARKVENCE" },
      websiteUrl: { type: String, default: "https://darkvence.com" },
      jobTitle: { type: String, default: "Business Development Manager" },
      description: {
        type: String,
        default:
          "Working at the intersection of technology and business growth, helping connect digital solutions with business opportunities through strategic planning, client communication, and technology-driven solutions.",
      },
      linkLabel: { type: String, default: "Visit Company Website" },
      employmentDates: { type: String, default: "" },
      showInAbout: { type: Boolean, default: true },
      showInExperience: { type: Boolean, default: true },
      showInFooter: { type: Boolean, default: true },
    },
    spacing: {
      desktopPaddingY: { type: Number, default: 72 },
      tabletPaddingY: { type: Number, default: 56 },
      mobilePaddingY: { type: Number, default: 40 },
      sectionTopPadding: { type: Number, default: 72 },
      sectionBottomPadding: { type: Number, default: 72 },
    },
    draft: { type: Schema.Types.Mixed, default: null },
    snapshots: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

export const SiteSettingsModel =
  mongoose.models.SiteSettings || mongoose.model("SiteSettings", siteSettingsSchema);
