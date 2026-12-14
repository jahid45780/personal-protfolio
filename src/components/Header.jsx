import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { ChevronDown, ExternalLink, Menu, Moon, Sun, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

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

const MOBILE_LOGO_TEXT_MAP = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
};

const DESKTOP_LOGO_TEXT_MAP = {
  sm: "sm:text-base",
  md: "sm:text-lg",
  lg: "sm:text-xl",
};

const LOGO_IMG_MAP = {
  sm: "w-6 h-6",
  md: "w-7 h-7",
  lg: "w-9 h-9",
};

function getShadowStyle(shadow) {
  switch (shadow) {
    case "none":
      return "none";
    case "md":
      return "0 8px 24px -6px rgba(0, 0, 0, 0.25)";
    case "lg":
      return "0 16px 40px -8px rgba(0, 0, 0, 0.35)";
    default:
      return "0 2px 12px -4px rgba(0, 0, 0, 0.16)";
  }
}

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const { navbar, settings } = usePortfolio();

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdownId(null);
  }, [location.pathname]);

  const logo = navbar?.logo || {
    visible: true,
    text: settings?.logoText || "Jahid Hossain",
    imageUrl: settings?.logoUrl || "",
    link: "/",
    size: "md",
    position: "left",
  };

  const design = navbar?.design || {
    backgroundColor: "#070912",
    backgroundOpacity: 0.72,
    blurIntensity: 14,
    height: 64,
    paddingX: 24,
    borderStyle: "hairline",
    borderColor: "rgba(148, 163, 184, 0.16)",
    textColor: "#cbd5e1",
    hoverColor: "#38bdf8",
    activeColor: "#60a5fa",
    fontSize: 14,
    linkSpacing: 24,
    borderRadius: 0,
    shadow: "sm",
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
    scrollOffset: 72,
    closeOnNavigate: true,
    animation: "fade",
  };

  const themeCfg = navbar?.theme || {
    darkBackground: "#070912",
    darkTextColor: "#e2e8f0",
    darkBorderColor: "rgba(148, 163, 184, 0.16)",
    darkAccentEffect: "#38bdf8",
    lightBackground: "#ffffff",
    lightTextColor: "#0f172a",
    lightBorderColor: "rgba(15, 23, 42, 0.1)",
    lightAccentEffect: "#4f46e5",
  };

  const threeD = navbar?.threeD || {
    enabled: true,
    blurIntensity: 12,
  };

  const navLinks = useMemo(() => {
    const list = navbar?.links?.length ? navbar.links : FALLBACK_LINKS;
    return [...list]
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [navbar]);

  const isActive = (href) => {
    if (!href || href.startsWith("http") || href.startsWith("#")) return false;
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  const handleLinkNavigation = (e, item) => {
    if (behavior.closeOnNavigate !== false) {
      setMobileOpen(false);
    }
    setOpenDropdownId(null);

    if (item.href?.startsWith("#")) {
      e.preventDefault();
      const targetId = item.href.slice(1);
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - (behavior.scrollOffset ?? 72);
          window.scrollTo({
            top: Math.max(0, top),
            behavior: behavior.smoothScroll !== false ? "smooth" : "auto",
          });
        }
      };
      if (location.pathname !== "/") {
        navigate("/");
        window.setTimeout(scrollToTarget, 120);
      } else {
        scrollToTarget();
      }
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const baseBgColor = isDark ? themeCfg.darkBackground : themeCfg.lightBackground;
  const baseTextColor = isDark ? themeCfg.darkTextColor : themeCfg.lightTextColor;
  const baseBorderColor = isDark ? themeCfg.darkBorderColor : themeCfg.lightBorderColor;
  const accentColor = isDark ? themeCfg.darkAccentEffect : themeCfg.lightAccentEffect;

  const isHome = location.pathname === "/";
  const effectiveOpacity =
    behavior.transparentAtTop && !scrolled
      ? isHome
        ? Math.min(design.backgroundOpacity, 0.16)
        : Math.min(design.backgroundOpacity, 0.35)
      : behavior.scrollBackground
      ? design.backgroundOpacity
      : Math.min(design.backgroundOpacity, 0.3);

  const blurPx = threeD.enabled
    ? Math.max(design.blurIntensity ?? 12, threeD.blurIntensity ?? 12)
    : design.blurIntensity ?? 12;

  const borderBottom =
    design.borderStyle === "none"
      ? "none"
      : `${design.borderStyle === "solid" ? "2px" : "1px"} solid ${
          scrolled || !behavior.transparentAtTop
            ? baseBorderColor || design.borderColor
            : "rgba(148, 163, 184, 0.08)"
        }`;

  const desktopLogoTextClass =
    DESKTOP_LOGO_TEXT_MAP[logo.size] || DESKTOP_LOGO_TEXT_MAP.md;
  const mobileLogoTextClass =
    MOBILE_LOGO_TEXT_MAP[responsive.mobileLogoSize] || MOBILE_LOGO_TEXT_MAP.sm;
  const desktopLogoImgClass = LOGO_IMG_MAP[logo.size] || LOGO_IMG_MAP.md;
  const navVisibilityClass =
    responsive.tabletLayout === "full" ? "hidden md:flex" : "hidden lg:flex";
  const mobileToggleClass =
    responsive.tabletLayout === "full" ? "md:hidden" : "lg:hidden";

  const animInitial =
    behavior.animation === "slide"
      ? { opacity: 0, y: -12 }
      : behavior.animation === "fade"
      ? { opacity: 0 }
      : false;

  const BrandElement = logo.visible !== false && (
    <Link
      to={logo.link || "/"}
      className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2.5 hover:opacity-90 transition-opacity ${mobileLogoTextClass} ${desktopLogoTextClass}`}
      style={{ color: baseTextColor }}
    >
      {logo.imageUrl ? (
        <img
          src={logo.imageUrl}
          alt={logo.text || "Logo"}
          referrerPolicy="no-referrer"
          className={`${desktopLogoImgClass} rounded-lg object-cover`}
        />
      ) : null}
      <span>{logo.text || settings?.logoText || "Jahid Hossain"}</span>
    </Link>
  );

  return (
    <motion.header
      initial={animInitial}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className={`${
        behavior.sticky !== false ? "fixed top-0" : "relative"
      } inset-x-0 z-40 transition-all duration-300`}
      style={{
        backgroundColor: hexToRgba(baseBgColor, effectiveOpacity),
        backdropFilter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        WebkitBackdropFilter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        borderBottom,
        borderRadius: design.borderRadius ? `${design.borderRadius}px` : undefined,
        boxShadow: scrolled ? getShadowStyle(design.shadow) : "none",
      }}
    >
      {/* Subtle 3D glass rim line connecting Navbar seamlessly to Hero lighting */}
      {threeD.enabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-50"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${accentColor} 50%, transparent 100%)`,
          }}
        />
      )}

      <div
        className="max-w-7xl mx-auto flex items-center justify-between gap-4"
        style={{
          height: `${design.height || 64}px`,
          paddingLeft: `${design.paddingX || 24}px`,
          paddingRight: `${design.paddingX || 24}px`,
        }}
      >
        {/* Zone 1: Brand (Left or Center) */}
        {logo.position === "center" ? (
          <div className="flex items-center lg:w-1/4">{/* Spacer when logo is centered */}</div>
        ) : (
          <div className="shrink-0">{BrandElement}</div>
        )}

        {/* Zone 2: Dynamic Navigation Links (Or centered Logo + links) */}
        {logo.position === "center" ? (
          <div className="flex items-center justify-center gap-8 flex-1 min-w-0">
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

        {/* Zone 3: Theme Switch + Mobile Menu Trigger (No Admin button in Navbar) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {mounted && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
              className="w-10 h-10 rounded-lg border border-slate-300/60 dark:border-slate-700/70 bg-white/40 dark:bg-slate-900/50 hover:bg-white/70 dark:hover:bg-slate-800/70 flex items-center justify-center transition-colors"
              style={{ color: baseTextColor }}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          {responsive.mobileMenuEnabled !== false && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className={`${mobileToggleClass} w-10 h-10 rounded-lg border border-slate-300/60 dark:border-slate-700/70 bg-white/40 dark:bg-slate-900/50 flex items-center justify-center`}
              style={{ color: baseTextColor }}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation (Dropdown or Slide Drawer) */}
      <AnimatePresence>
        {mobileOpen && responsive.mobileMenuEnabled !== false && (
          <motion.div
            initial={
              responsive.mobileAnimation === "none"
                ? false
                : responsive.mobileAnimation === "fade"
                ? { opacity: 0 }
                : { opacity: 0, y: -10 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              responsive.mobileAnimation === "none"
                ? undefined
                : responsive.mobileAnimation === "fade"
                ? { opacity: 0 }
                : { opacity: 0, y: -10 }
            }
            transition={{ duration: 0.2 }}
            className={`${mobileToggleClass} ${
              responsive.mobileMenuStyle === "drawer"
                ? "fixed right-0 bottom-0 w-72 border-l shadow-2xl overflow-y-auto"
                : "border-b shadow-lg"
            } bg-white/95 dark:bg-[#0b0f1c]/95 backdrop-blur-lg border-slate-200 dark:border-slate-800 px-4 py-4`}
            style={
              responsive.mobileMenuStyle === "drawer"
                ? { top: `${design.height || 64}px` }
                : undefined
            }
          >
            <div
              className={
                responsive.mobileLayout === "compact"
                  ? "grid grid-cols-2 gap-2"
                  : "space-y-1"
              }
            >
              {navLinks.map((item) => {
                const active = behavior.activeHighlight && isActive(item.href);
                const hasChildren = (item.children || []).length > 0;
                return (
                  <div key={item.id} className="space-y-1">
                    {item.isExternal ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => behavior.closeOnNavigate !== false && setMobileOpen(false)}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                      </a>
                    ) : (
                      <Link
                        to={item.href.startsWith("#") ? "/" : item.href}
                        onClick={(e) => handleLinkNavigation(e, item)}
                        className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          active
                            ? "bg-indigo-500/10 font-semibold"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                        }`}
                        style={active ? { color: design.activeColor || accentColor } : undefined}
                      >
                        {item.label}
                      </Link>
                    )}

                    {hasChildren && (
                      <div className="pl-4 space-y-1">
                        {(item.children || []).map((child) =>
                          child.isExternal ? (
                            <a
                              key={child.id}
                              href={child.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-500"
                            >
                              {child.label}
                            </a>
                          ) : (
                            <Link
                              key={child.id}
                              to={child.href.startsWith("#") ? "/" : child.href}
                              onClick={(e) => handleLinkNavigation(e, child)}
                              className="block px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-500"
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

  function renderNavLink(item) {
    const active = behavior.activeHighlight && isActive(item.href);
    const hovered = hoveredId === item.id;
    const hasChildren = (item.children || []).length > 0;
    const dropdownOpen = openDropdownId === item.id;

    const computedColor = active
      ? design.activeColor || accentColor
      : hovered
      ? design.hoverColor || accentColor
      : baseTextColor || design.textColor;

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
          <button
            type="button"
            onClick={() => setOpenDropdownId(dropdownOpen ? null : item.id)}
            aria-expanded={dropdownOpen}
            className="relative py-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors"
            style={{ color: computedColor }}
          >
            <span>{item.label}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 top-full pt-2 min-w-[180px] z-50">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b0f1c]/95 backdrop-blur-md shadow-xl p-1.5 space-y-0.5">
                {item.isExternal ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                ) : (
                  <Link
                    to={item.href.startsWith("#") ? "/" : item.href}
                    onClick={(e) => handleLinkNavigation(e, item)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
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
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span>{child.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ) : (
                    <Link
                      key={child.id}
                      to={child.href.startsWith("#") ? "/" : child.href}
                      onClick={(e) => handleLinkNavigation(e, child)}
                      className="block px-3 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {child.label}
                    </Link>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (item.isExternal) {
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId(null)}
          className="relative py-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors"
          style={{ color: computedColor }}
        >
          <span>{item.label}</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.href.startsWith("#") ? "/" : item.href}
        onClick={(e) => handleLinkNavigation(e, item)}
        onMouseEnter={() => setHoveredId(item.id)}
        onMouseLeave={() => setHoveredId(null)}
        className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
          active ? "font-semibold" : ""
        }`}
        style={{ color: computedColor }}
      >
        <span>{item.label}</span>
        {active && (
          <motion.span
            layoutId="navbar-active-underline"
            className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full"
            style={{
              background: `linear-gradient(90deg, ${design.activeColor || accentColor}, ${
                design.hoverColor || accentColor
              })`,
            }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
      </Link>
    );
  }
}
