import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { ChevronDown, ExternalLink, Moon, Sun } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";
import { useNavigationMode } from "@/lib/useNavigationMode";
import { resolveNavIcon } from "@/lib/navIcons";
import Jahid3DLogo from "./Jahid3DLogo";

const FALLBACK_LINKS = [
  { id: "home", label: "Home", href: "/", isExternal: false, enabled: true, order: 1, children: [] },
  { id: "skills", label: "Skills", href: "/skills", isExternal: false, enabled: true, order: 2, children: [] },
  { id: "experience", label: "Experience", href: "/experience", isExternal: false, enabled: true, order: 3, children: [] },
  { id: "education", label: "Education", href: "/education", isExternal: false, enabled: true, order: 4, children: [] },
  { id: "projects", label: "Projects", href: "/projects", isExternal: false, enabled: true, order: 5, children: [] },
  { id: "blog", label: "Blog", href: "/blog", isExternal: false, enabled: true, order: 6, children: [] },
  { id: "contact", label: "Contact", href: "/contact", isExternal: false, enabled: true, order: 7, children: [] },
];

function hexToRgba(color, alpha) {
  if (!color) return `rgba(7, 9, 18, ${alpha})`;
  if (color === "transparent") return "transparent";
  if (color.startsWith("rgb")) return color;
  const clean = color.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return color;
}

function getNavbarBoxShadow(shadow, isDark, floating, accentColor, threeDEnabled) {
  const specularRim = isDark
    ? "inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(129, 140, 248, 0.14)"
    : "inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(99, 102, 241, 0.12)";

  const depthAura = threeDEnabled
    ? isDark
      ? `0 10px 30px -12px ${hexToRgba(accentColor || "#6366f1", 0.34)}`
      : `0 10px 26px -12px ${hexToRgba(accentColor || "#4f46e5", 0.2)}`
    : "";

  let baseShadow = "";
  switch (shadow) {
    case "none":
      baseShadow = "";
      break;
    case "sm":
      baseShadow = isDark
        ? "0 6px 20px -6px rgba(2, 6, 23, 0.55)"
        : "0 6px 20px -6px rgba(15, 23, 42, 0.12)";
      break;
    case "lg":
      baseShadow = isDark
        ? "0 20px 50px -12px rgba(2, 6, 23, 0.78)"
        : "0 18px 42px -12px rgba(15, 23, 42, 0.18)";
      break;
    default:
      // "md"
      baseShadow = isDark
        ? "0 14px 36px -10px rgba(2, 6, 23, 0.68)"
        : "0 12px 30px -10px rgba(15, 23, 42, 0.14)";
      break;
  }

  const parts = [floating || threeDEnabled ? specularRim : "", baseShadow, depthAura].filter(Boolean);
  return parts.length ? parts.join(", ") : "none";
}

function InteractiveNavSurface({
  children,
  hoverEffect,
  active,
  isHovered,
  className = "",
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const enabled = !prefersReducedMotion && hoverEffect && hoverEffect !== "none";

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  const tiltRotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const tiltRotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const magneticX = useTransform(springX, [-0.5, 0.5], [-3.5, 3.5]);
  const magneticY = useTransform(springY, [-0.5, 0.5], [-3, 3]);

  const handleMouseMove = (e) => {
    if (!enabled || !ref.current) return;
    if (hoverEffect !== "tilt" && hoverEffect !== "magnetic") return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const motionStyle =
    !enabled
      ? undefined
      : hoverEffect === "tilt"
      ? {
          rotateX: tiltRotateX,
          rotateY: tiltRotateY,
          transformStyle: "preserve-3d",
        }
      : hoverEffect === "magnetic"
      ? {
          x: magneticX,
          y: magneticY,
        }
      : undefined;

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={hoverEffect === "tilt" && enabled ? { perspective: "600px" } : undefined}
      className={className}
    >
      <motion.div
        style={motionStyle}
        animate={
          !enabled
            ? undefined
            : hoverEffect === "glow"
            ? { scale: isHovered ? 1.04 : 1, y: isHovered ? -1 : 0 }
            : hoverEffect === "tilt"
            ? { y: isHovered || active ? -1 : 0 }
            : undefined
        }
        transition={{ duration: 0.18 }}
        className="relative inline-flex items-center"
      >
        {children}
      </motion.div>
    </div>
  );
}

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const { navbar, settings } = usePortfolio();
  const { showTopHeader, showDesktopNavLinks, showMobileHamburger } = useNavigationMode();
  const prefersReducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeSectionId, setActiveSectionId] = useState("home");

  const isDark = resolvedTheme !== "light";

  const logo = navbar?.logo || {
    visible: true,
    text: settings?.logoText || "JAHID",
    secondaryText: "HOSSAIN",
    imageUrl: settings?.logoUrl || "",
    link: "/",
    size: "md",
    position: "left",
    typography: "outfit",
    enable3D: true,
    enableAnimation: true,
  };

  const design = navbar?.design || {
    backgroundColor: "#070912",
    backgroundOpacity: 0.72,
    blurIntensity: 18,
    height: 68,
    paddingX: 24,
    borderStyle: "hairline",
    borderColor: "rgba(148, 163, 184, 0.18)",
    textColor: "#cbd5e1",
    hoverColor: "#a855f7",
    activeColor: "#818cf8",
    fontSize: 14,
    linkSpacing: 24,
    borderRadius: 18,
    shadow: "md",
    floating: true,
  };

  const responsive = navbar?.responsive || {
    mobileMenuEnabled: true,
    mobileMenuStyle: "dropdown",
    mobileLogoSize: "sm",
    mobileLayout: "stacked",
    mobileAnimation: "slide",
    tabletLayout: "compact",
  };

  const behavior = navbar?.behavior || {
    sticky: true,
    transparentAtTop: true,
    scrollBackground: true,
    activeHighlight: true,
    smoothScroll: true,
    scrollOffset: 88,
    closeOnNavigate: true,
    animation: "fade",
  };

  const themeCfg = navbar?.theme || {
    darkBackground: "#070912",
    darkTextColor: "#e2e8f0",
    darkBorderColor: "rgba(148, 163, 184, 0.18)",
    darkAccentEffect: "#818cf8",
    lightBackground: "#ffffff",
    lightTextColor: "#0f172a",
    lightBorderColor: "rgba(99, 102, 241, 0.16)",
    lightAccentEffect: "#4f46e5",
  };

  const threeD = navbar?.threeD || {
    enabled: true,
    backgroundAnimation: true,
    particlesVisible: true,
    intensity: 1,
    blurIntensity: 16,
    opacity: 0.72,
    speed: 1,
    hoverEffects: "tilt",
    activeIndicator: "underline",
    floatingContainer: true,
  };

  const navLinks = useMemo(() => {
    const list = navbar?.links?.length ? navbar.links : FALLBACK_LINKS;
    return [...list]
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [navbar]);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active scroll-section detection on the Home route
  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSectionId("");
      return;
    }

    const sectionIds = ["home", "about", "strategy", "projects", "services", "testimonials", "blog"];
    const updateActiveSection = () => {
      if (window.scrollY < 220) {
        setActiveSectionId("home");
        return;
      }
      const offset = (behavior.scrollOffset ?? 88) + 80;
      let current = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = id;
        }
      }
      setActiveSectionId(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveSection);
  }, [location.pathname, behavior.scrollOffset]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdownId(null);
  }, [location.pathname]);

  const hasHashLinksOnHome = useMemo(
    () => navLinks.some((item) => item.href?.startsWith("#") || item.href?.startsWith("/#")),
    [navLinks]
  );

  const isActive = (href) => {
    if (!href || href.startsWith("http")) return false;
    if (href.startsWith("#") || href.startsWith("/#")) {
      if (location.pathname !== "/") return false;
      const targetId = href.replace(/^\/?#/, "");
      return activeSectionId === targetId;
    }
    if (href === "/") {
      if (location.pathname !== "/") return false;
      if (hasHashLinksOnHome && activeSectionId && activeSectionId !== "home") {
        // Only defer Home highlight if a configured nav item matches the active section
        const matchedSectionLink = navLinks.some(
          (l) => (l.href?.startsWith("#") || l.href?.startsWith("/#")) && l.href.replace(/^\/?#/, "") === activeSectionId
        );
        return !matchedSectionLink;
      }
      return true;
    }
    return location.pathname.startsWith(href);
  };

  const scrollToSectionId = (targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - (behavior.scrollOffset ?? 88);
    window.scrollTo({
      top: Math.max(0, top),
      behavior: behavior.smoothScroll !== false ? "smooth" : "auto",
    });
  };

  const handleLinkNavigation = (e, item) => {
    if (behavior.closeOnNavigate !== false) {
      setMobileOpen(false);
    }
    setOpenDropdownId(null);

    if (item.href === "/" && location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: behavior.smoothScroll !== false ? "smooth" : "auto",
      });
      return;
    }

    if (item.href?.startsWith("#") || item.href?.startsWith("/#")) {
      e.preventDefault();
      const targetId = item.href.replace(/^\/?#/, "");
      if (location.pathname !== "/") {
        navigate("/");
        window.setTimeout(() => scrollToSectionId(targetId), 140);
      } else {
        scrollToSectionId(targetId);
      }
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const isHome = location.pathname === "/";
  const isFloating = design.floating !== false;
  const baseBgColor = isDark ? themeCfg.darkBackground : themeCfg.lightBackground;
  const baseTextColor = isDark ? themeCfg.darkTextColor : themeCfg.lightTextColor;
  const baseBorderColor = isDark ? themeCfg.darkBorderColor : themeCfg.lightBorderColor;
  const accentColor = isDark ? themeCfg.darkAccentEffect : themeCfg.lightAccentEffect;
  const hoverColor = design.hoverColor || accentColor || "#a855f7";
  const activeColor = design.activeColor || accentColor || "#818cf8";
  const hoverEffect = threeD.enabled ? threeD.hoverEffects || "tilt" : "none";
  const activeIndicator = threeD.activeIndicator || "underline";

  const effectiveOpacity =
    behavior.transparentAtTop && !scrolled
      ? isHome
        ? isDark
          ? Math.min(design.backgroundOpacity ?? 0.72, 0.42)
          : Math.min(design.backgroundOpacity ?? 0.72, 0.68)
        : isDark
          ? Math.min(design.backgroundOpacity ?? 0.72, 0.54)
          : Math.min(design.backgroundOpacity ?? 0.72, 0.76)
      : behavior.scrollBackground
      ? design.backgroundOpacity ?? 0.72
      : Math.min(design.backgroundOpacity ?? 0.72, 0.48);

  const blurPx = threeD.enabled
    ? Math.max(design.blurIntensity ?? 16, threeD.blurIntensity ?? 16)
    : design.blurIntensity ?? 16;

  const computedBorder =
    design.borderStyle === "none"
      ? "none"
      : `${design.borderStyle === "solid" ? "2px" : "1px"} solid ${
          scrolled || !behavior.transparentAtTop
            ? baseBorderColor || design.borderColor
            : isDark
            ? "rgba(165, 180, 252, 0.22)"
            : "rgba(99, 102, 241, 0.16)"
        }`;

  const navVisibilityClass = showDesktopNavLinks ? "flex" : "hidden";
  const mobileToggleClass = showMobileHamburger ? "flex" : "hidden";

  if (!showTopHeader) {
    return null;
  }

  const animInitial =
    prefersReducedMotion || behavior.animation === "none"
      ? false
      : behavior.animation === "slide"
      ? { opacity: 0, y: -14 }
      : { opacity: 0 };

  const shouldFloatMotion =
    isFloating &&
    threeD.enabled &&
    (threeD.floatingContainer ?? true) &&
    !prefersReducedMotion &&
    !scrolled &&
    !mobileOpen;

  const BrandElement = logo.visible !== false && (
    <Jahid3DLogo
      logo={logo}
      isDark={isDark}
      mobileSize={responsive.mobileLogoSize || "sm"}
      accentColor={accentColor}
      onClick={() => {
        if (behavior.closeOnNavigate !== false) setMobileOpen(false);
        if (location.pathname === "/") {
          window.scrollTo({
            top: 0,
            behavior: behavior.smoothScroll !== false ? "smooth" : "auto",
          });
        }
      }}
    />
  );

  const borderRadiusPx =
    design.borderRadius !== undefined
      ? `${design.borderRadius}px`
      : isFloating
      ? "18px"
      : undefined;

  const barHeightPx = Math.max(56, Math.min(92, design.height || 68));

  return (
    <motion.header
      initial={animInitial}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className={`${
        behavior.sticky !== false ? "fixed top-0" : "relative"
      } inset-x-0 z-40 ${
        isFloating ? "px-2.5 sm:px-5 lg:px-6 pt-2 sm:pt-3 pointer-events-none" : ""
      }`}
    >
      {/* Floating or Full-Bleed 3D Glassmorphic Container */}
      <motion.div
        animate={
          shouldFloatMotion
            ? { y: [0, -1.5, 0] }
            : { y: 0 }
        }
        transition={
          shouldFloatMotion
            ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.25 }
        }
        className={`relative pointer-events-auto transition-all duration-300 ${
          isFloating ? "max-w-7xl mx-auto" : "w-full"
        }`}
        style={{
          backgroundColor: hexToRgba(baseBgColor, effectiveOpacity),
          backdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(165%)` : undefined,
          WebkitBackdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(165%)` : undefined,
          border: isFloating ? computedBorder : undefined,
          borderBottom: !isFloating ? computedBorder : undefined,
          borderRadius: borderRadiusPx,
          boxShadow: getNavbarBoxShadow(
            scrolled ? design.shadow : isFloating ? design.shadow || "sm" : "none",
            isDark,
            isFloating,
            accentColor,
            threeD.enabled
          ),
        }}
      >
        {/* Top Specular Glass Reflection Rim */}
        {threeD.enabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-75"
            style={{
              background: isDark
                ? `linear-gradient(90deg, transparent 0%, rgba(165, 180, 252, 0.55) 35%, rgba(192, 132, 252, 0.65) 65%, transparent 100%)`
                : `linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.95) 50%, transparent 100%)`,
            }}
          />
        )}

        {/* Bottom 3D Indigo/Purple Rim Glow */}
        {threeD.enabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 bottom-0 h-px opacity-60"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accentColor} 35%, #a855f7 65%, transparent 100%)`,
            }}
          />
        )}

        <div
          className={`${isFloating ? "" : "max-w-7xl mx-auto"} flex items-center justify-between gap-3 sm:gap-4`}
          style={{
            height: `${barHeightPx}px`,
            paddingLeft: `${Math.max(12, Math.min(48, design.paddingX || 24))}px`,
            paddingRight: `${Math.max(12, Math.min(48, design.paddingX || 24))}px`,
          }}
        >
          {/* Zone 1: Jahid 3D Brand Logo */}
          {logo.position === "center" ? (
            <div className="hidden lg:flex items-center lg:w-1/4" />
          ) : (
            <div className="shrink-0">{BrandElement}</div>
          )}

          {/* Zone 2: Navigation Links */}
          {logo.position === "center" ? (
            <div className="flex items-center justify-between lg:justify-center gap-6 lg:gap-8 flex-1 min-w-0">
              <div className="shrink-0">{BrandElement}</div>
              <nav
                aria-label="Primary Navigation"
                className={`${navVisibilityClass} items-center font-medium`}
                style={{
                  gap: `${design.linkSpacing || 24}px`,
                  fontSize: `${design.fontSize || 14}px`,
                }}
              >
                {navLinks.map((item) => renderNavLink(item))}
              </nav>
            </div>
          ) : (
            <nav
              aria-label="Primary Navigation"
              className={`${navVisibilityClass} items-center font-medium`}
              style={{
                gap: `${design.linkSpacing || 24}px`,
                fontSize: `${design.fontSize || 14}px`,
              }}
            >
              {navLinks.map((item) => renderNavLink(item))}
            </nav>
          )}

          {/* Zone 3: 3D Dark/Light Toggle & Animated Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            {mounted && (
              <motion.button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
                whileHover={prefersReducedMotion ? undefined : { y: -1.5, scale: 1.05 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
                className="relative w-10 h-10 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center overflow-hidden border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                style={{
                  color: baseTextColor,
                  borderColor: isDark
                    ? "rgba(165, 180, 252, 0.24)"
                    : "rgba(99, 102, 241, 0.2)",
                  background: isDark
                    ? "linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.92))"
                    : "linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(238, 242, 255, 0.85))",
                  boxShadow: isDark
                    ? "inset 0 1px 0 rgba(255,255,255,0.16), 0 6px 14px -4px rgba(99, 102, 241, 0.35)"
                    : "inset 0 1px 0 rgba(255,255,255,0.95), 0 6px 14px -4px rgba(79, 70, 229, 0.16)",
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.span
                      key="sun"
                      initial={prefersReducedMotion ? false : { rotate: -90, scale: 0.5, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { rotate: 90, scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-center justify-center text-amber-300 drop-shadow-[0_0_6px_rgba(252,211,77,0.5)]"
                    >
                      <Sun className="w-4 h-4" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={prefersReducedMotion ? false : { rotate: 90, scale: 0.5, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { rotate: -90, scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-center justify-center text-indigo-600 drop-shadow-[0_0_5px_rgba(79,70,229,0.28)]"
                    >
                      <Moon className="w-4 h-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )}

            {showMobileHamburger && responsive.mobileMenuEnabled !== false && (
              <motion.button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileOpen}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
                className={`${mobileToggleClass} relative w-11 h-11 rounded-xl flex items-center justify-center border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
                style={{
                  color: baseTextColor,
                  borderColor: isDark
                    ? "rgba(165, 180, 252, 0.24)"
                    : "rgba(99, 102, 241, 0.2)",
                  background: isDark
                    ? "linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.92))"
                    : "linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(238, 242, 255, 0.85))",
                  boxShadow: isDark
                    ? "inset 0 1px 0 rgba(255,255,255,0.16), 0 6px 14px -4px rgba(99, 102, 241, 0.35)"
                    : "inset 0 1px 0 rgba(255,255,255,0.95), 0 6px 14px -4px rgba(79, 70, 229, 0.16)",
                }}
              >
                <div className="w-5 h-4 relative flex flex-col justify-between items-center">
                  <motion.span
                    animate={
                      mobileOpen
                        ? { rotate: 45, y: 7, width: "100%" }
                        : { rotate: 0, y: 0, width: "100%" }
                    }
                    transition={{ duration: 0.22 }}
                    className="block h-[2px] w-full rounded-full bg-current origin-center"
                  />
                  <motion.span
                    animate={mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.16 }}
                    className="block h-[2px] w-4 rounded-full bg-current self-end"
                  />
                  <motion.span
                    animate={
                      mobileOpen
                        ? { rotate: -45, y: -7, width: "100%" }
                        : { rotate: 0, y: 0, width: "75%" }
                    }
                    transition={{ duration: 0.22 }}
                    className="block h-[2px] rounded-full bg-current self-start origin-center"
                  />
                </div>
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {mobileOpen &&
          responsive.mobileMenuEnabled !== false &&
          responsive.mobileMenuStyle === "drawer" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className={`${mobileToggleClass} pointer-events-auto fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-40`}
            />
          )}
      </AnimatePresence>

      {/* Responsive Mobile Navigation (Floating Dropdown or Slide Drawer when Bottom Nav is off or Tablet compact) */}
      <AnimatePresence>
        {mobileOpen && showMobileHamburger && responsive.mobileMenuEnabled !== false && (
          <motion.div
            initial={
              prefersReducedMotion || responsive.mobileAnimation === "none"
                ? false
                : responsive.mobileMenuStyle === "drawer"
                ? { opacity: 0, x: 28 }
                : responsive.mobileAnimation === "fade"
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.98 }
            }
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion || responsive.mobileAnimation === "none"
                ? undefined
                : responsive.mobileMenuStyle === "drawer"
                ? { opacity: 0, x: 28 }
                : responsive.mobileAnimation === "fade"
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.98 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`${mobileToggleClass} pointer-events-auto ${
              responsive.mobileMenuStyle === "drawer"
                ? "fixed right-0 top-0 bottom-0 w-72 z-50 border-l shadow-2xl overflow-y-auto pt-20 pb-6"
                : `${
                    isFloating ? "max-w-7xl mx-auto mt-2 rounded-2xl border" : "border-b"
                  } shadow-2xl overflow-hidden`
            } bg-white/95 dark:bg-[#090d1a]/95 backdrop-blur-xl border-slate-200/80 dark:border-indigo-500/25 px-4 py-4`}
          >
            <div
              className={
                responsive.mobileLayout === "compact"
                  ? "grid grid-cols-2 gap-2"
                  : "space-y-1.5"
              }
            >
              {navLinks.map((item) => {
                const active = behavior.activeHighlight && isActive(item.href);
                const hasChildren = (item.children || []).length > 0;
                const NavIcon = item.icon ? resolveNavIcon(item.icon, item.href) : null;
                return (
                  <div key={item.id} className="space-y-1">
                    {item.isExternal ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => behavior.closeOnNavigate !== false && setMobileOpen(false)}
                        className="min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          {NavIcon && <NavIcon className="w-4 h-4 opacity-75" />}
                          <span>{item.label}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                      </a>
                    ) : (
                      <Link
                        to={item.href.startsWith("#") || item.href.startsWith("/#") ? "/" : item.href}
                        onClick={(e) => handleLinkNavigation(e, item)}
                        className={`min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                          active
                            ? "font-semibold bg-gradient-to-r from-indigo-500/15 to-purple-500/10 border border-indigo-500/30 shadow-sm"
                            : "font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-slate-800/60"
                        }`}
                        style={active ? { color: activeColor } : undefined}
                      >
                        <span className="inline-flex items-center gap-2">
                          {NavIcon && <NavIcon className="w-4 h-4 opacity-80" />}
                          <span>{item.label}</span>
                        </span>
                      </Link>
                    )}

                    {hasChildren && (
                      <div className="pl-3 space-y-1">
                        {(item.children || []).map((child) =>
                          child.isExternal ? (
                            <a
                              key={child.id}
                              href={child.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[40px] flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-500"
                            >
                              <span>{child.label}</span>
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </a>
                          ) : (
                            <Link
                              key={child.id}
                              to={child.href.startsWith("#") || child.href.startsWith("/#") ? "/" : child.href}
                              onClick={(e) => handleLinkNavigation(e, child)}
                              className="min-h-[40px] flex items-center px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-500"
                            >
                              {child.label}
                            </Link>
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );

  function renderActiveIndicator(active, isDropdown = false) {
    if (!active) return null;

    if (activeIndicator === "pill3d") {
      return (
        <motion.span
          layoutId="navbar-active-plate"
          aria-hidden="true"
          className="absolute -inset-x-2.5 -inset-y-1 -z-10 rounded-xl border"
          style={{
            borderColor: hexToRgba(activeColor, 0.38),
            background: isDark
              ? `linear-gradient(145deg, ${hexToRgba(activeColor, 0.18)}, rgba(168, 85, 247, 0.12))`
              : `linear-gradient(145deg, ${hexToRgba(activeColor, 0.12)}, rgba(168, 85, 247, 0.08))`,
            boxShadow: isDark
              ? `inset 0 1px 0 rgba(255,255,255,0.16), 0 6px 14px -4px ${hexToRgba(activeColor, 0.35)}`
              : `inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 12px -4px ${hexToRgba(activeColor, 0.2)}`,
          }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
        />
      );
    }

    if (activeIndicator === "glow") {
      return (
        <motion.span
          layoutId="navbar-active-glow"
          aria-hidden="true"
          className="absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full"
          style={{
            background: `linear-gradient(90deg, ${activeColor}, ${hoverColor})`,
            boxShadow: `0 0 12px 2px ${hexToRgba(activeColor, 0.65)}`,
          }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
        />
      );
    }

    if (isDropdown) return null;

    return (
      <motion.span
        layoutId="navbar-active-underline"
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full"
        style={{
          background: `linear-gradient(90deg, ${activeColor}, ${hoverColor})`,
          boxShadow: threeD.enabled ? `0 2px 8px ${hexToRgba(activeColor, 0.45)}` : undefined,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      />
    );
  }

  function renderNavLink(item) {
    const active = behavior.activeHighlight && isActive(item.href);
    const hovered = hoveredId === item.id;
    const hasChildren = (item.children || []).length > 0;
    const dropdownOpen = openDropdownId === item.id;

    const computedColor = active
      ? activeColor
      : hovered
      ? hoverColor
      : baseTextColor || design.textColor;

    const glowShadow =
      hoverEffect === "glow" && (hovered || active)
        ? `0 0 14px ${hexToRgba(active ? activeColor : hoverColor, 0.55)}`
        : undefined;

    if (hasChildren) {
      return (
        <div
          key={item.id}
          className="relative"
          onMouseEnter={() => {
            setHoveredId(item.id);
            setOpenDropdownId(item.id);
          }}
          onMouseLeave={() => {
            setHoveredId(null);
            setOpenDropdownId(null);
          }}
        >
          <InteractiveNavSurface hoverEffect={hoverEffect} active={active} isHovered={hovered}>
            <button
              type="button"
              onClick={() => setOpenDropdownId(dropdownOpen ? null : item.id)}
              aria-expanded={dropdownOpen}
              className={`relative py-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                active ? "font-semibold" : ""
              }`}
              style={{ color: computedColor, textShadow: glowShadow }}
            >
              <span>{item.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
              {renderActiveIndicator(active, true)}
            </button>
          </InteractiveNavSurface>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="absolute left-0 top-full pt-2.5 min-w-[190px] z-50"
              >
                <div className="rounded-xl border border-slate-200/80 dark:border-indigo-500/25 bg-white/95 dark:bg-[#090d1a]/95 backdrop-blur-xl shadow-2xl p-1.5 space-y-0.5">
                  {item.isExternal ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ) : (
                    <Link
                      to={item.href.startsWith("#") || item.href.startsWith("/#") ? "/" : item.href}
                      onClick={(e) => handleLinkNavigation(e, item)}
                      className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-white hover:bg-indigo-500/10"
                    >
                      {item.label} Overview
                    </Link>
                  )}
                  {(item.children || []).map((child) =>
                    child.isExternal ? (
                      <a
                        key={child.id}
                        href={child.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10"
                      >
                        <span>{child.label}</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                    ) : (
                      <Link
                        key={child.id}
                        to={child.href.startsWith("#") || child.href.startsWith("/#") ? "/" : child.href}
                        onClick={(e) => handleLinkNavigation(e, child)}
                        className="block px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10"
                      >
                        {child.label}
                      </Link>
                    )
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    if (item.isExternal) {
      return (
        <div
          key={item.id}
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId(null)}
        >
          <InteractiveNavSurface hoverEffect={hoverEffect} active={false} isHovered={hovered}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="relative py-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors"
              style={{ color: computedColor, textShadow: glowShadow }}
            >
              <span>{item.label}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </InteractiveNavSurface>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        onMouseEnter={() => setHoveredId(item.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        <InteractiveNavSurface hoverEffect={hoverEffect} active={active} isHovered={hovered}>
          <Link
            to={item.href.startsWith("#") || item.href.startsWith("/#") ? "/" : item.href}
            onClick={(e) => handleLinkNavigation(e, item)}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
              active ? "font-semibold" : ""
            }`}
            style={{ color: computedColor, textShadow: glowShadow }}
          >
            <span>{item.label}</span>
            {renderActiveIndicator(active)}
          </Link>
        </InteractiveNavSurface>
      </div>
    );
  }
}
