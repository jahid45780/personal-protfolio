export interface PublicIntegrationsConfig {
  consent: {
    requireConsent: boolean;
    bannerTitle: string;
    bannerMessage: string;
    acceptLabel: string;
    declineLabel: string;
  };
  facebookPixel: {
    enabled: boolean;
    pixelId: string;
    trackPageView: boolean;
    trackViewContent: boolean;
    trackContact: boolean;
    trackLead: boolean;
  };
  googleTagManager: {
    enabled: boolean;
    containerId: string;
    trackPageViews: boolean;
    trackRouteChanges: boolean;
    trackContactSubmit: boolean;
    trackProjectViews: boolean;
    trackCtaClicks: boolean;
    trackResumeDownloads: boolean;
  };
}

export type ConsentDecision = "accepted" | "declined" | null;

const CONSENT_STORAGE_KEY = "portfolio_analytics_consent";
const FB_PIXEL_REGEX = /^\d{8,20}$/;
const GTM_ID_REGEX = /^GTM-[A-Z0-9]{4,12}$/;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
    dataLayer?: Array<Record<string, unknown>>;
    __fbPixelLoadedId?: string;
    __gtmLoadedId?: string;
  }
}

let activeConfig: PublicIntegrationsConfig | null = null;
let lastTrackedRouteKey = "";
let lastTrackedRouteTime = 0;

export function getStoredConsent(): ConsentDecision {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "accepted" || val === "declined") return val;
    return null;
  } catch {
    return null;
  }
}

export function setStoredConsent(decision: "accepted" | "declined"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, decision);
  } catch {
    // Ignore storage restriction
  }
}

export function clearStoredConsent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

export function hasTrackingPermission(config: PublicIntegrationsConfig | null): boolean {
  if (!config) return false;
  if (!config.consent?.requireConsent) return true;
  return getStoredConsent() === "accepted";
}

function initFacebookPixel(pixelId: string): void {
  if (typeof window === "undefined") return;
  if (!FB_PIXEL_REGEX.test(pixelId)) return;
  if (window.__fbPixelLoadedId === pixelId) return;

  if (!window.fbq) {
    const n = function (...args: unknown[]) {
      if (n.callMethod) {
        n.callMethod(...args);
      } else {
        n.queue = n.queue || [];
        n.queue.push(args);
      }
    } as NonNullable<Window["fbq"]>;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
    if (!window._fbq) window._fbq = n;
  }

  if (!document.getElementById("fb-pixel-script")) {
    const script = document.createElement("script");
    script.id = "fb-pixel-script";
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.fbq("init", pixelId);
  window.__fbPixelLoadedId = pixelId;
}

function initGoogleTagManager(containerId: string): void {
  if (typeof window === "undefined") return;
  const cleanId = containerId.toUpperCase();
  if (!GTM_ID_REGEX.test(cleanId)) return;
  if (window.__gtmLoadedId === cleanId) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    "gtm.start": Date.now(),
    event: "gtm.js",
  });

  if (!document.getElementById("gtm-loader-script")) {
    const script = document.createElement("script");
    script.id = "gtm-loader-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cleanId)}`;
    document.head.appendChild(script);
  }

  window.__gtmLoadedId = cleanId;
}

export function syncTrackingScripts(config: PublicIntegrationsConfig | null): void {
  activeConfig = config;
  if (!config || !hasTrackingPermission(config)) return;

  if (config.facebookPixel?.enabled && FB_PIXEL_REGEX.test(config.facebookPixel.pixelId)) {
    initFacebookPixel(config.facebookPixel.pixelId);
  }

  if (
    config.googleTagManager?.enabled &&
    GTM_ID_REGEX.test(config.googleTagManager.containerId.toUpperCase())
  ) {
    initGoogleTagManager(config.googleTagManager.containerId);
  }
}

export function trackRoutePageView(pathname: string): void {
  if (!activeConfig || !hasTrackingPermission(activeConfig)) return;
  if (pathname.startsWith("/admin")) return;

  const now = Date.now();
  if (lastTrackedRouteKey === pathname && now - lastTrackedRouteTime < 800) {
    return;
  }
  lastTrackedRouteKey = pathname;
  lastTrackedRouteTime = now;

  if (
    activeConfig.facebookPixel?.enabled &&
    activeConfig.facebookPixel.trackPageView &&
    window.__fbPixelLoadedId &&
    window.fbq
  ) {
    window.fbq("track", "PageView");
  }

  if (
    activeConfig.googleTagManager?.enabled &&
    (activeConfig.googleTagManager.trackPageViews ||
      activeConfig.googleTagManager.trackRouteChanges) &&
    window.__gtmLoadedId &&
    window.dataLayer
  ) {
    window.dataLayer.push({
      event: "spa_route_change",
      page_path: pathname,
      page_title: typeof document !== "undefined" ? document.title : "",
    });
  }
}

export function trackProjectView(projectTitle: string, projectType: string): void {
  if (!activeConfig || !hasTrackingPermission(activeConfig)) return;

  if (
    activeConfig.facebookPixel?.enabled &&
    activeConfig.facebookPixel.trackViewContent &&
    window.__fbPixelLoadedId &&
    window.fbq
  ) {
    window.fbq("track", "ViewContent", {
      content_name: projectTitle,
      content_category: projectType,
      content_type: "project",
    });
  }

  if (
    activeConfig.googleTagManager?.enabled &&
    activeConfig.googleTagManager.trackProjectViews &&
    window.__gtmLoadedId &&
    window.dataLayer
  ) {
    window.dataLayer.push({
      event: "project_view",
      project_title: projectTitle,
      project_type: projectType,
    });
  }
}

export function trackContactSubmission(): void {
  if (!activeConfig || !hasTrackingPermission(activeConfig)) return;

  // Never send personal details, email addresses, or message contents
  if (
    activeConfig.facebookPixel?.enabled &&
    activeConfig.facebookPixel.trackContact &&
    window.__fbPixelLoadedId &&
    window.fbq
  ) {
    window.fbq("track", "Contact", {
      content_category: "portfolio_inquiry",
    });
  }

  if (
    activeConfig.googleTagManager?.enabled &&
    activeConfig.googleTagManager.trackContactSubmit &&
    window.__gtmLoadedId &&
    window.dataLayer
  ) {
    window.dataLayer.push({
      event: "contact_submit",
      form_location: "contact_page",
    });
  }
}

export function trackResumeDownload(fileName = "resume.pdf"): void {
  if (!activeConfig || !hasTrackingPermission(activeConfig)) return;

  if (
    activeConfig.facebookPixel?.enabled &&
    activeConfig.facebookPixel.trackLead &&
    window.__fbPixelLoadedId &&
    window.fbq
  ) {
    window.fbq("track", "Lead", {
      content_name: "resume_download",
    });
  }

  if (
    activeConfig.googleTagManager?.enabled &&
    activeConfig.googleTagManager.trackResumeDownloads &&
    window.__gtmLoadedId &&
    window.dataLayer
  ) {
    window.dataLayer.push({
      event: "resume_download",
      file_name: fileName,
    });
  }
}

export function trackCtaClick(label: string, target: string): void {
  if (!activeConfig || !hasTrackingPermission(activeConfig)) return;

  if (
    activeConfig.googleTagManager?.enabled &&
    activeConfig.googleTagManager.trackCtaClicks &&
    window.__gtmLoadedId &&
    window.dataLayer
  ) {
    window.dataLayer.push({
      event: "cta_click",
      cta_label: label,
      cta_target: target,
    });
  }
}
