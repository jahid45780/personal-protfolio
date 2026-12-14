import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const safeUrl = z
  .string()
  .trim()
  .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
  .optional()
  .default("");

const sectionVisibilitySchema = z.object({
  visible: z.boolean().optional(),
  showOnDesktop: z.boolean().optional(),
  showOnMobile: z.boolean().optional(),
});

const strategyHighlightItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(4).max(500),
  outcome: z.string().trim().max(180).optional().default(""),
  icon: z.string().trim().max(40).optional().default("Lightbulb"),
  enabled: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).optional().default(0),
});

export const updateSiteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(100).optional(),
  logoText: z.string().trim().min(1).max(60).optional(),
  logoUrl: safeUrl.optional(),
  faviconUrl: safeUrl.optional(),
  defaultTheme: z.enum(["dark", "light"]).optional(),
  accentColor: z.string().trim().max(30).optional(),
  fontDisplay: z.string().trim().max(60).optional(),
  fontBody: z.string().trim().max(60).optional(),
  animationsEnabled: z.boolean().optional(),
  contactEmail: z.string().trim().email().optional(),
  contactLocation: z.string().trim().max(120).optional(),
  footerText: z.string().trim().max(240).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  ogImage: safeUrl.optional(),
  branding: z
    .object({
      primaryTitle: z.string().trim().max(140).optional(),
      tagline: z.string().trim().max(240).optional(),
      positioning: z.string().trim().max(600).optional(),
    })
    .optional(),
  hero: z
    .object({
      badgeText: z.string().trim().max(140).optional(),
      greeting: z.string().trim().max(60).optional(),
      headingPrefix: z.string().trim().max(40).optional(),
      profileName: z.string().trim().max(100).optional(),
      professionalTitle: z.string().trim().max(140).optional(),
      headline: z.string().trim().max(220).optional(),
      subtitle: z.string().trim().max(800).optional(),
      animatedWords: z.array(z.string().trim().min(1).max(80)).optional(),
      roleIndicators: z.array(z.string().trim().min(1).max(80)).optional(),
      availabilityText: z.string().trim().max(140).optional(),
      isAvailable: z.boolean().optional(),
      primaryCtaLabel: z.string().trim().max(60).optional(),
      primaryCtaUrl: safeUrl.optional(),
      secondaryCtaLabel: z.string().trim().max(60).optional(),
      secondaryCtaUrl: safeUrl.optional(),
      profileImage: safeUrl.optional(),
      enable3DHero: z.boolean().optional(),
      hero3DIntensity: z.coerce.number().min(0.2).max(2).optional(),
      codeSnippet: z.string().max(4000).optional(),
    })
    .optional(),
  about: z
    .object({
      heading: z.string().trim().max(140).optional(),
      biography: z.string().trim().max(3000).optional(),
      description: z.string().trim().max(3000).optional(),
      profileImage: safeUrl.optional(),
      cvLabel: z.string().trim().max(80).optional(),
      technicalExpertiseTitle: z.string().trim().max(80).optional(),
      technicalExpertise: z.array(z.string().trim().min(1).max(100)).optional(),
      businessExpertiseTitle: z.string().trim().max(80).optional(),
      businessExpertise: z.array(z.string().trim().min(1).max(100)).optional(),
      stats: z
        .array(
          z.object({
            label: z.string().trim().min(1).max(60),
            value: z.string().trim().min(1).max(40),
          })
        )
        .optional(),
      techBadges: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(60),
            imageUrl: safeUrl.optional().default(""),
          })
        )
        .max(12)
        .optional(),
    })
    .optional(),
  strategyHighlights: z
    .object({
      enabled: z.boolean().optional(),
      kicker: z.string().trim().max(80).optional(),
      heading: z.string().trim().max(140).optional(),
      subtitle: z.string().trim().max(400).optional(),
      items: z.array(strategyHighlightItemSchema).optional(),
    })
    .optional(),
  contact: z
    .object({
      kicker: z.string().trim().max(80).optional(),
      heading: z.string().trim().max(160).optional(),
      description: z.string().trim().max(500).optional(),
      ctaText: z.string().trim().max(160).optional(),
      submitLabel: z.string().trim().max(60).optional(),
    })
    .optional(),
  sections: z
    .object({
      hero: sectionVisibilitySchema.optional(),
      about: sectionVisibilitySchema.optional(),
      strategyHighlights: sectionVisibilitySchema.optional(),
      featuredProjects: sectionVisibilitySchema.optional(),
      services: sectionVisibilitySchema.optional(),
      testimonials: sectionVisibilitySchema.optional(),
      latestBlog: sectionVisibilitySchema.optional(),
    })
    .optional(),
  footer: z
    .object({
      isVisible: z.boolean().optional(),
      showAdminPortalLink: z.boolean().optional(),
      adminPortalLabel: z.string().trim().min(1).max(50).optional(),
      adminPortalPosition: z.enum(["left", "center", "right"]).optional(),
    })
    .optional(),
  company: z
    .object({
      enabled: z.boolean().optional(),
      companyName: z.string().trim().max(120).optional(),
      websiteUrl: safeUrl.optional(),
      jobTitle: z.string().trim().max(140).optional(),
      description: z.string().trim().max(1000).optional(),
      linkLabel: z.string().trim().max(80).optional(),
      employmentDates: z.string().trim().max(80).optional(),
      showInAbout: z.boolean().optional(),
      showInExperience: z.boolean().optional(),
      showInFooter: z.boolean().optional(),
    })
    .optional(),
  spacing: z
    .object({
      desktopPaddingY: z.coerce.number().min(24).max(160).optional(),
      tabletPaddingY: z.coerce.number().min(20).max(140).optional(),
      mobilePaddingY: z.coerce.number().min(16).max(120).optional(),
      sectionTopPadding: z.coerce.number().min(20).max(160).optional(),
      sectionBottomPadding: z.coerce.number().min(20).max(160).optional(),
    })
    .optional(),
  snapshotLabel: z.string().trim().max(80).optional(),
});
