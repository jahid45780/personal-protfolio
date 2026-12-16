import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePortfolio } from "@/context/PortfolioContext";

export interface NavigationModeResult {
  viewportWidth: number;
  isAdminRoute: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  desktopEnabled: boolean;
  mobileBottomEnabled: boolean;
  showBottomNav: boolean;
  showTopHeader: boolean;
  showDesktopNavLinks: boolean;
  showMobileHamburger: boolean;
}

export function useNavigationMode(): NavigationModeResult {
  const location = useLocation();
  const { navigation, responsiveSettings } = usePortfolio();
  const isAdminRoute = location.pathname.startsWith("/admin");

  const [viewportWidth, setViewportWidth] = useState<number>(() => {
    if (typeof window === "undefined") return 1280;
    return window.innerWidth;
  });

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && document.documentElement) {
      ro = new ResizeObserver(updateWidth);
      ro.observe(document.documentElement);
    }
    return () => {
      window.removeEventListener("resize", updateWidth);
      ro?.disconnect();
    };
  }, []);

  const mobileMaxWidth =
    navigation?.breakpoints?.mobileMaxWidth ?? responsiveSettings?.mobileMaxWidth ?? 767;
  const desktopMinWidth =
    navigation?.breakpoints?.desktopMinWidth ?? responsiveSettings?.desktopMinWidth ?? 1024;
  const tabletBehavior =
    navigation?.breakpoints?.tabletBehavior ?? responsiveSettings?.tabletNavMode ?? "top-compact";
  const bottomNavVisibility =
    navigation?.breakpoints?.bottomNavVisibility ?? "mobile-only";

  const isMobile = viewportWidth <= mobileMaxWidth;
  const isDesktop = viewportWidth >= desktopMinWidth;
  const isTablet = !isMobile && !isDesktop;

  const desktopEnabled = navigation?.desktop?.enabled !== false;
  const mobileBottomEnabled =
    (navigation?.mobileBottom?.enabled ?? true) &&
    (responsiveSettings?.bottomNavEnabled ?? true);

  const showBottomNav =
    !isAdminRoute &&
    mobileBottomEnabled &&
    ((isMobile && bottomNavVisibility !== "hidden") ||
      (isTablet &&
        (bottomNavVisibility === "mobile-and-tablet" || tabletBehavior === "bottom-nav")));

  const showTopHeader =
    !isAdminRoute &&
    (isDesktop ? desktopEnabled : true);

  const showDesktopNavLinks =
    (isDesktop && desktopEnabled) || (isTablet && tabletBehavior === "top-full");

  const showMobileHamburger =
    !showBottomNav && !showDesktopNavLinks;

  return {
    viewportWidth,
    isAdminRoute,
    isMobile,
    isTablet,
    isDesktop,
    desktopEnabled,
    mobileBottomEnabled,
    showBottomNav,
    showTopHeader,
    showDesktopNavLinks,
    showMobileHamburger,
  };
}
