import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getAuthToken } from "../lib/api";
import {
  getStoredConsent,
  setStoredConsent,
  syncTrackingScripts,
  trackRoutePageView,
  type ConsentDecision,
  type PublicIntegrationsConfig,
} from "../lib/tracking";

export interface ProjectItem {
  _id: string;
  title: string;
  description: string;
  overview?: string;
  businessProblem?: string;
  proposedSolution?: string;
  technicalArchitecture?: string;
  businessValue?: string;
  keyFeatures?: string[];
  type: "frontend" | "backend" | "fullstack";
  tags: string[];
  api?: string[];
  links: {
    github?: string;
    githubServer?: string;
    demo?: string;
  };
  image?: string;
  gallery?: string[];
  featured?: boolean;
  published?: boolean;
  order?: number;
}

export interface SkillItem {
  _id: string;
  name: string;
  category: string;
  group?: "technical" | "business";
  description?: string;
  level: number;
  icon: string;
  color: string;
  order: number;
  published?: boolean;
}

export interface ExperienceItem {
  _id: string;
  title: string;
  company: string;
  websiteUrl?: string;
  employmentType?: string;
  startDate?: string;
  endDate?: string;
  period: string;
  location?: string;
  roleCategory?: "technical" | "business" | "hybrid";
  description: string;
  responsibilities?: string[];
  achievements?: string[];
  technologies?: string[];
  businessImpact?: string;
  icon?: string;
  order?: number;
  published?: boolean;
}

export interface EducationItem {
  _id: string;
  degree: string;
  school: string;
  period?: string;
  mascot?: string;
  achievements: string[];
  order?: number;
  published?: boolean;
}

export interface ServiceItem {
  _id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
  timeline?: string;
  published?: boolean;
  order?: number;
}

export interface TestimonialItem {
  _id: string;
  name: string;
  role: string;
  company?: string;
  quote: string;
  rating: number;
  status: "approved" | "hidden" | "pending";
  avatarUrl?: string;
  order?: number;
}

export interface BlogVideoMeta {
  url: string;
  provider?: "upload" | "mp4" | "youtube" | "vimeo" | "external";
  thumbnailUrl?: string;
  duration?: string;
  captionsUrl?: string;
  captionsText?: string;
}

export interface BlogGalleryImage {
  url: string;
  caption?: string;
}

export interface BlogCategoryItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  color?: string;
  enabled: boolean;
  order: number;
}

export interface BlogPostItem {
  _id: string;
  title: string;
  slug: string;
  contentType?: "article" | "video" | "photo";
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  featuredImage?: string;
  featured?: boolean;
  order?: number;
  views?: number;
  video?: BlogVideoMeta;
  galleryLayout?: "grid" | "masonry" | "carousel";
  galleryImages?: BlogGalleryImage[];
  seoTitle?: string;
  seoDescription?: string;
  status: "draft" | "published" | "scheduled";
  readTime?: string;
  publishedAt?: string;
}

export interface SocialLinkItem {
  _id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  visible: boolean;
  order: number;
}

export interface ResumeItem {
  _id: string;
  title: string;
  fileUrl: string;
  fileName: string;
  isVisible: boolean;
  downloadPreference?: "pdf" | "docx" | "both";
  pdf?: { url: string; fileName: string; fileSize: number; uploadedAt: string; publicId?: string } | null;
  docx?: { url: string; fileName: string; fileSize: number; uploadedAt: string; publicId?: string } | null;
}

export interface NavDropdownItem {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  enabled: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  isExternal: boolean;
  enabled: boolean;
  order: number;
  children?: NavDropdownItem[];
}

export interface MobileNavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  isExternal: boolean;
  enabled: boolean;
  order: number;
}

export interface NavigationConfigData {
  desktop: NavbarConfigData & { enabled?: boolean };
  mobileBottom: {
    enabled: boolean;
    items: MobileNavItem[];
    maxItems: number;
    activeItemOverride: string;
    backgroundColor: string;
    lightBackgroundColor: string;
    transparency: number;
    blurIntensity: number;
    borderColor: string;
    borderGlow: boolean;
    activeColor: string;
    animation: "spring" | "slide" | "glow" | "none";
    iconSize: "sm" | "md" | "lg";
    showLabels: boolean;
    height: number;
    bottomSpacing: number;
    safeAreaEnabled: boolean;
  };
  breakpoints: {
    desktopMinWidth: number;
    mobileMaxWidth: number;
    tabletBehavior: "top-compact" | "top-full" | "bottom-nav";
    bottomNavVisibility: "mobile-only" | "mobile-and-tablet" | "hidden";
  };
}

export interface LoadingScreenConfig {
  enabled: boolean;
  displayPolicy: "first-visit" | "every-session" | "every-visit" | "disabled";
  logoText: string;
  logoImageUrl: string;
  brandName: string;
  welcomeText: string;
  backgroundColor: string;
  primaryAccentColor: string;
  secondaryAccentColor: string;
  enable3DAnimation: boolean;
  enableParticles: boolean;
  animationSpeed: number;
  animationIntensity: number;
  showProgressIndicator: boolean;
  showPercentage: boolean;
  minDisplayDurationMs: number;
  maxLoadingTimeoutMs: number;
  exitTransition: "fade-scale" | "curtain-up" | "dissolve";
  mobileQuality: "auto" | "low" | "medium" | "high";
  reducedMotionBehavior: "skip" | "minimal-fade";
}

export interface AppearanceConfig {
  defaultTheme: "dark" | "light";
  accentColor: string;
  secondaryAccentColor: string;
  animationsEnabled: boolean;
  mobile3DQuality: "auto" | "low" | "medium" | "high";
  mobileParticlesEnabled: boolean;
  glassBlurIntensity: number;
  reducedMotionFallback: "static" | "css-gradient";
}

export interface ResponsiveSettingsConfig {
  mobileMaxWidth: number;
  tabletMaxWidth: number;
  desktopMinWidth: number;
  tabletNavMode: "top-compact" | "top-full" | "bottom-nav";
  bottomNavEnabled: boolean;
  safeAreaPaddingEnabled: boolean;
  mobileHeroCompact: boolean;
  touchTargetMinPx: number;
}

export interface PublicAiAgentConfig {
  enabled: boolean;
  floatingButtonEnabled: boolean;
  showOnHomepageOnly: boolean;
  agentName: string;
  agentRole: string;
  description: string;
  avatarStyle: "orb" | "bot" | "sparkles" | "initials";
  avatarUrl: string;
  welcomeMessage: string;
  availabilityStatus: "online" | "busy" | "offline";
  availabilityLabel: string;
  suggestedQuestions: string[];
  maxHistoryMessages: number;
  providerConfigured: boolean;
}

export interface NavbarConfigData {
  key?: string;
  enabled?: boolean;
  logo: {
    visible: boolean;
    text: string;
    secondaryText?: string;
    imageUrl: string;
    link: string;
    size: "sm" | "md" | "lg";
    position: "left" | "center";
    typography?: "outfit" | "display" | "editorial" | "mono";
    enable3D?: boolean;
    enableAnimation?: boolean;
  };
  links: NavLinkItem[];
  design: {
    backgroundColor: string;
    backgroundOpacity: number;
    blurIntensity: number;
    height: number;
    paddingX: number;
    borderStyle: "none" | "solid" | "hairline";
    borderColor: string;
    textColor: string;
    hoverColor: string;
    activeColor: string;
    fontSize: number;
    linkSpacing: number;
    borderRadius: number;
    shadow: "none" | "sm" | "md" | "lg";
    floating?: boolean;
  };
  responsive: {
    mobileMenuEnabled: boolean;
    mobileMenuStyle: "drawer" | "dropdown";
    mobileLogoSize: "sm" | "md" | "lg";
    mobileLayout: "stacked" | "compact";
    mobileAnimation: "slide" | "fade" | "none";
    tabletLayout: "compact" | "full";
  };
  behavior: {
    sticky: boolean;
    transparentAtTop: boolean;
    scrollBackground: boolean;
    activeHighlight: boolean;
    smoothScroll: boolean;
    scrollOffset: number;
    closeOnNavigate: boolean;
    animation: "fade" | "slide" | "none";
  };
  theme: {
    darkBackground: string;
    darkTextColor: string;
    darkBorderColor: string;
    darkAccentEffect: string;
    lightBackground: string;
    lightTextColor: string;
    lightBorderColor: string;
    lightAccentEffect: string;
  };
  threeD: {
    enabled: boolean;
    backgroundAnimation: boolean;
    particlesVisible: boolean;
    intensity: number;
    blurIntensity: number;
    opacity: number;
    speed: number;
    hoverEffects?: "tilt" | "glow" | "magnetic" | "none";
    activeIndicator?: "underline" | "pill3d" | "glow";
    floatingContainer?: boolean;
  };
}

export interface StrategyHighlightItem {
  id: string;
  title: string;
  description: string;
  outcome?: string;
  icon?: string;
  enabled?: boolean;
  order?: number;
}

export interface SectionVisibilityConfig {
  visible?: boolean;
  showOnDesktop?: boolean;
  showOnMobile?: boolean;
}

export interface SiteSettingsSnapshot {
  id: string;
  label: string;
  createdAt: string;
  createdBy?: string;
}

export interface SiteSettingsData {
  siteName: string;
  logoText: string;
  logoUrl?: string;
  faviconUrl?: string;
  defaultTheme: "dark" | "light";
  accentColor: string;
  animationsEnabled: boolean;
  contactEmail: string;
  contactLocation: string;
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  ogImage?: string;
  branding?: {
    primaryTitle: string;
    tagline: string;
    positioning: string;
  };
  hero: {
    badgeText: string;
    greeting: string;
    headingPrefix: string;
    profileName: string;
    professionalTitle: string;
    headline?: string;
    subtitle: string;
    animatedWords: string[];
    roleIndicators?: string[];
    availabilityText: string;
    isAvailable: boolean;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    profileImage: string;
    enable3DHero: boolean;
    hero3DIntensity: number;
    codeSnippet: string;
  };
  about: {
    heading: string;
    biography: string;
    description: string;
    profileImage: string;
    cvLabel: string;
    technicalExpertiseTitle?: string;
    technicalExpertise?: string[];
    businessExpertiseTitle?: string;
    businessExpertise?: string[];
    stats: Array<{ label: string; value: string }>;
    techBadges?: Array<{ name: string; imageUrl: string }>;
  };
  strategyHighlights?: {
    enabled: boolean;
    kicker: string;
    heading: string;
    subtitle: string;
    items: StrategyHighlightItem[];
  };
  contact?: {
    kicker: string;
    heading: string;
    description: string;
    ctaText: string;
    submitLabel: string;
  };
  sections?: {
    hero?: SectionVisibilityConfig;
    about?: SectionVisibilityConfig;
    strategyHighlights?: SectionVisibilityConfig;
    featuredProjects?: SectionVisibilityConfig;
    services?: SectionVisibilityConfig;
    testimonials?: SectionVisibilityConfig;
    latestBlog?: SectionVisibilityConfig;
  };
  footer?: {
    isVisible: boolean;
    showAdminPortalLink: boolean;
    adminPortalLabel: string;
    adminPortalPosition: "left" | "center" | "right";
  };
  company?: {
    enabled: boolean;
    companyName: string;
    websiteUrl: string;
    jobTitle: string;
    description: string;
    linkLabel: string;
    employmentDates: string;
    showInAbout: boolean;
    showInExperience: boolean;
    showInFooter: boolean;
  };
  spacing?: {
    desktopPaddingY: number;
    tabletPaddingY: number;
    mobilePaddingY: number;
    sectionTopPadding: number;
    sectionBottomPadding: number;
  };
  draft?: Partial<SiteSettingsData> | null;
  snapshots?: SiteSettingsSnapshot[];
}

interface PortfolioContextValue {
  loading: boolean;
  error: string | null;
  settings: SiteSettingsData | null;
  navbar: NavbarConfigData | null;
  navigation: NavigationConfigData | null;
  loadingScreen: LoadingScreenConfig | null;
  appearance: AppearanceConfig | null;
  responsiveSettings: ResponsiveSettingsConfig | null;
  aiAgentConfig: PublicAiAgentConfig | null;
  integrations: PublicIntegrationsConfig | null;
  projects: ProjectItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  blogPosts: BlogPostItem[];
  blogCategories: BlogCategoryItem[];
  socialLinks: SocialLinkItem[];
  resume: ResumeItem | null;
  heroRightMode: "3d" | "code";
  setHeroRightMode: (mode: "3d" | "code") => void;
  previewDraftMode: boolean;
  setPreviewDraftMode: (enabled: boolean) => void;
  introComplete: boolean;
  setIntroComplete: (done: boolean) => void;
  loadingPreviewConfig: LoadingScreenConfig | null;
  openLoadingPreview: (draftConfig?: LoadingScreenConfig | null) => void;
  closeLoadingPreview: () => void;
  consentDecision: ConsentDecision;
  consentModalOpen: boolean;
  openConsentModal: () => void;
  closeConsentModal: () => void;
  acceptAnalyticsConsent: () => void;
  declineAnalyticsConsent: () => void;
  refreshAll: (draftOverride?: boolean) => Promise<void>;
  trackRouteView: (route: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [navbar, setNavbar] = useState<NavbarConfigData | null>(null);
  const [navigation, setNavigation] = useState<NavigationConfigData | null>(null);
  const [loadingScreen, setLoadingScreen] = useState<LoadingScreenConfig | null>(null);
  const [appearance, setAppearance] = useState<AppearanceConfig | null>(null);
  const [responsiveSettings, setResponsiveSettings] = useState<ResponsiveSettingsConfig | null>(null);
  const [aiAgentConfig, setAiAgentConfig] = useState<PublicAiAgentConfig | null>(null);
  const [integrations, setIntegrations] = useState<PublicIntegrationsConfig | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostItem[]>([]);
  const [blogCategories, setBlogCategories] = useState<BlogCategoryItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [resume, setResume] = useState<ResumeItem | null>(null);

  const [heroRightMode, setHeroRightMode] = useState<"3d" | "code">("3d");
  const [previewDraftMode, setPreviewDraftModeState] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [loadingPreviewConfig, setLoadingPreviewConfig] = useState<LoadingScreenConfig | null>(null);
  const [consentDecision, setConsentDecision] = useState<ConsentDecision>(() => getStoredConsent());
  const [consentModalOpen, setConsentModalOpen] = useState(false);

  const refreshAll = useCallback(
    async (draftOverride?: boolean) => {
      setError(null);
      const useDraft =
        (draftOverride !== undefined ? draftOverride : previewDraftMode) && Boolean(getAuthToken());
      const settingsEndpoint = useDraft ? "/site-settings?preview=draft" : "/site-settings";

      try {
        const [
          settingsRes,
          navbarRes,
          navigationRes,
          loadingScreenRes,
          appearanceRes,
          responsiveRes,
          aiAgentRes,
          integrationsRes,
          projectsRes,
          skillsRes,
          expRes,
          eduRes,
          srvRes,
          testRes,
          blogRes,
          blogCatRes,
          socialRes,
          resumeRes,
        ] = await Promise.all([
          api.get<SiteSettingsData>(settingsEndpoint),
          api.get<NavbarConfigData>("/navbar"),
          api.get<NavigationConfigData>("/navigation").catch(() => ({ data: null })),
          api.get<LoadingScreenConfig>("/loading-screen").catch(() => ({ data: null })),
          api.get<AppearanceConfig>("/appearance").catch(() => ({ data: null })),
          api.get<ResponsiveSettingsConfig>("/responsive-settings").catch(() => ({ data: null })),
          api.get<PublicAiAgentConfig>("/ai-agent/config").catch(() => ({ data: null })),
          api.get<PublicIntegrationsConfig>("/integrations/public"),
          api.get<ProjectItem[]>("/projects?limit=100"),
          api.get<SkillItem[]>("/skills?limit=100"),
          api.get<ExperienceItem[]>("/experiences"),
          api.get<EducationItem[]>("/education"),
          api.get<ServiceItem[]>("/services"),
          api.get<TestimonialItem[]>("/testimonials"),
          api.get<BlogPostItem[]>("/blog?limit=50"),
          api.get<BlogCategoryItem[]>("/blog-categories").catch(() => ({ data: [] as BlogCategoryItem[] })),
          api.get<SocialLinkItem[]>("/social-links"),
          api.get<ResumeItem>("/resume"),
        ]);

        setSettings(settingsRes.data);
        setNavbar(navbarRes.data);
        if (navigationRes.data) setNavigation(navigationRes.data);
        if (loadingScreenRes.data) setLoadingScreen(loadingScreenRes.data);
        if (appearanceRes.data) setAppearance(appearanceRes.data);
        if (responsiveRes.data) setResponsiveSettings(responsiveRes.data);
        if (aiAgentRes.data) setAiAgentConfig(aiAgentRes.data);
        setIntegrations(integrationsRes.data);
        setProjects(projectsRes.data);
        setSkills(skillsRes.data);
        setExperiences(expRes.data);
        setEducation(eduRes.data);
        setServices(srvRes.data);
        setTestimonials(testRes.data);
        setBlogPosts(blogRes.data);
        setBlogCategories(blogCatRes.data);
        setSocialLinks(socialRes.data);
        setResume(resumeRes.data);

        syncTrackingScripts(integrationsRes.data);

        if (settingsRes.data?.seoTitle) {
          document.title = settingsRes.data.seoTitle;
        }
        if (settingsRes.data?.seoDescription) {
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
            metaDesc.setAttribute("content", settingsRes.data.seoDescription);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load portfolio data");
      } finally {
        setLoading(false);
      }
    },
    [previewDraftMode]
  );

  const setPreviewDraftMode = useCallback(
    (enabled: boolean) => {
      const next = enabled && Boolean(getAuthToken());
      setPreviewDraftModeState(next);
      refreshAll(next);
    },
    [refreshAll]
  );

  useEffect(() => {
    refreshAll(false);
  }, [refreshAll]);

  useEffect(() => {
    const sp = settings?.spacing;
    const desktopBase = sp?.desktopPaddingY ?? 72;
    const tabletBase = sp?.tabletPaddingY ?? 56;
    const mobileBase = sp?.mobilePaddingY ?? 40;
    const topPx = sp?.sectionTopPadding ?? desktopBase;
    const bottomPx = sp?.sectionBottomPadding ?? desktopBase;
    const topRatio = desktopBase > 0 ? topPx / desktopBase : 1;
    const bottomRatio = desktopBase > 0 ? bottomPx / desktopBase : 1;

    const root = document.documentElement.style;
    root.setProperty("--sec-pt-mobile", `${Math.round(mobileBase * topRatio)}px`);
    root.setProperty("--sec-pb-mobile", `${Math.round(mobileBase * bottomRatio)}px`);
    root.setProperty("--sec-pt-tablet", `${Math.round(tabletBase * topRatio)}px`);
    root.setProperty("--sec-pb-tablet", `${Math.round(tabletBase * bottomRatio)}px`);
    root.setProperty("--sec-pt-desktop", `${Math.round(topPx)}px`);
    root.setProperty("--sec-pb-desktop", `${Math.round(bottomPx)}px`);
  }, [settings?.spacing]);

  const acceptAnalyticsConsent = useCallback(() => {
    setStoredConsent("accepted");
    setConsentDecision("accepted");
    setConsentModalOpen(false);
    syncTrackingScripts(integrations);
    if (typeof window !== "undefined") {
      trackRoutePageView(window.location.pathname);
    }
  }, [integrations]);

  const declineAnalyticsConsent = useCallback(() => {
    setStoredConsent("declined");
    setConsentDecision("declined");
    setConsentModalOpen(false);
  }, []);

  const openConsentModal = useCallback(() => setConsentModalOpen(true), []);
  const closeConsentModal = useCallback(() => setConsentModalOpen(false), []);

  const openLoadingPreview = useCallback(
    (draftConfig?: LoadingScreenConfig | null) => {
      setLoadingPreviewConfig(draftConfig || loadingScreen);
    },
    [loadingScreen]
  );

  const closeLoadingPreview = useCallback(() => {
    setLoadingPreviewConfig(null);
  }, []);

  const trackRouteView = useCallback((route: string) => {
    if (route.startsWith("/admin")) return;
    api.post("/analytics/track", { route }).catch(() => {});
    trackRoutePageView(route);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        loading,
        error,
        settings,
        navbar,
        navigation,
        loadingScreen,
        appearance,
        responsiveSettings,
        aiAgentConfig,
        integrations,
        projects,
        skills,
        experiences,
        education,
        services,
        testimonials,
        blogPosts,
        blogCategories,
        socialLinks,
        resume,
        heroRightMode,
        setHeroRightMode,
        previewDraftMode,
        setPreviewDraftMode,
        introComplete,
        setIntroComplete,
        loadingPreviewConfig,
        openLoadingPreview,
        closeLoadingPreview,
        consentDecision,
        consentModalOpen,
        openConsentModal,
        closeConsentModal,
        acceptAnalyticsConsent,
        declineAnalyticsConsent,
        refreshAll,
        trackRouteView,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
