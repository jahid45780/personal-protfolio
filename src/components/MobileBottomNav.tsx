import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { usePortfolio, type MobileNavItem } from "@/context/PortfolioContext";
import { resolveNavIcon } from "@/lib/navIcons";
import { useNavigationMode } from "@/lib/useNavigationMode";

const DEFAULT_MOBILE_ITEMS: MobileNavItem[] = [
  { id: "m-home", label: "Home", href: "/", icon: "Home", isExternal: false, enabled: true, order: 1 },
  { id: "m-about", label: "About", href: "/#about", icon: "User", isExternal: false, enabled: true, order: 2 },
  { id: "m-skills", label: "Skills", href: "/skills", icon: "Code2", isExternal: false, enabled: true, order: 3 },
  { id: "m-projects", label: "Projects", href: "/projects", icon: "FolderGit2", isExternal: false, enabled: true, order: 4 },
  { id: "m-contact", label: "Contact", href: "/contact", icon: "Mail", isExternal: false, enabled: true, order: 5 },
];

function hexToRgba(color: string, alpha: number): string {
  if (!color) return `rgba(9, 13, 26, ${alpha})`;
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

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { navigation, navbar } = usePortfolio();
  const { showBottomNav } = useNavigationMode();
  const [activeSectionId, setActiveSectionId] = useState("home");

  const isDark = resolvedTheme !== "light";
  const cfg = navigation?.mobileBottom;

  const items = useMemo(() => {
    const raw = cfg?.items?.length ? cfg.items : DEFAULT_MOBILE_ITEMS;
    const maxItems = Math.max(3, Math.min(6, cfg?.maxItems ?? 5));
    return [...raw]
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .slice(0, maxItems);
  }, [cfg?.items, cfg?.maxItems]);

  const scrollOffset = navbar?.behavior?.scrollOffset ?? 84;
  const smoothScroll = navbar?.behavior?.smoothScroll !== false;

  useEffect(() => {
    if (!showBottomNav || location.pathname !== "/") {
      setActiveSectionId("");
      return;
    }

    const sectionIds = ["home", "about", "strategy", "projects", "services", "testimonials", "blog"];
    const onScroll = () => {
      if (window.scrollY < 200) {
        setActiveSectionId("home");
        return;
      }
      const threshold = scrollOffset + 90;
      let current = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveSectionId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [showBottomNav, location.pathname, scrollOffset]);

  if (!showBottomNav || items.length === 0) {
    return null;
  }

  const isItemActive = (item: MobileNavItem): boolean => {
    const override = (cfg?.activeItemOverride || "").trim();
    if (override) {
      return item.id === override || item.href === override || item.label.toLowerCase() === override.toLowerCase();
    }
    const href = item.href || "";
    if (!href || item.isExternal || href.startsWith("http")) return false;
    if (href.startsWith("#") || href.startsWith("/#")) {
      if (location.pathname !== "/") return false;
      const targetId = href.replace(/^\/?#/, "");
      return activeSectionId === targetId;
    }
    if (href === "/") {
      if (location.pathname !== "/") return false;
      const matchedSection = items.some(
        (l) => (l.href.startsWith("#") || l.href.startsWith("/#")) && l.href.replace(/^\/?#/, "") === activeSectionId
      );
      return !matchedSection || activeSectionId === "home" || !activeSectionId;
    }
    return location.pathname.startsWith(href);
  };

  const scrollToSection = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - scrollOffset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: smoothScroll && !prefersReducedMotion ? "smooth" : "auto",
    });
  };

  const handleNavClick = (e: MouseEvent, item: MobileNavItem) => {
    if (item.isExternal) return;

    if (item.href === "/" && location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: smoothScroll && !prefersReducedMotion ? "smooth" : "auto",
      });
      return;
    }

    if (item.href.startsWith("#") || item.href.startsWith("/#")) {
      e.preventDefault();
      const targetId = item.href.replace(/^\/?#/, "");
      if (location.pathname !== "/") {
        navigate("/");
        window.setTimeout(() => scrollToSection(targetId), 160);
      } else {
        scrollToSection(targetId);
      }
    }
  };

  const heightPx = Math.max(54, Math.min(82, cfg?.height ?? 62));
  const bottomSpacingPx = Math.max(6, Math.min(28, cfg?.bottomSpacing ?? 12));
  const safeAreaEnabled = cfg?.safeAreaEnabled !== false;
  const transparency = cfg?.transparency ?? 0.86;
  const blurPx = cfg?.blurIntensity ?? 20;
  const activeColor = cfg?.activeColor || "#818cf8";
  const borderGlow = cfg?.borderGlow !== false;
  const showLabels = cfg?.showLabels !== false;
  const animMode = prefersReducedMotion ? "none" : cfg?.animation ?? "spring";

  const iconSizeClass =
    cfg?.iconSize === "sm"
      ? "w-4 h-4"
      : cfg?.iconSize === "lg"
      ? "w-[22px] h-[22px]"
      : "w-[18px] h-[18px]";

  const baseBg = isDark
    ? cfg?.backgroundColor || "#090d1a"
    : cfg?.lightBackgroundColor || "#ffffff";

  const borderColor =
    cfg?.borderColor ||
    (isDark ? "rgba(129, 140, 248, 0.28)" : "rgba(99, 102, 241, 0.2)");

  return (
    <AnimatePresence>
      <motion.nav
        aria-label="Mobile Bottom Navigation"
        initial={
          animMode === "none"
            ? false
            : animMode === "slide"
            ? { y: 36, opacity: 0 }
            : { y: 20, opacity: 0, scale: 0.96 }
        }
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={animMode === "none" ? undefined : { y: 28, opacity: 0 }}
        transition={
          animMode === "spring"
            ? { type: "spring", stiffness: 320, damping: 28 }
            : { duration: 0.25 }
        }
        className="fixed inset-x-0 z-40 px-3 pointer-events-none flex justify-center"
        style={{
          bottom: safeAreaEnabled
            ? `calc(env(safe-area-inset-bottom, 0px) + ${bottomSpacingPx}px)`
            : `${bottomSpacingPx}px`,
        }}
      >
        <div
          className="pointer-events-auto relative w-full max-w-md rounded-full flex items-center justify-around px-1.5"
          style={{
            height: `${heightPx}px`,
            backgroundColor: hexToRgba(baseBg, transparency),
            backdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(175%)` : undefined,
            WebkitBackdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(175%)` : undefined,
            border: `1px solid ${borderColor}`,
            boxShadow: borderGlow
              ? isDark
                ? `inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 32px -8px rgba(2,6,23,0.85), 0 0 22px -6px ${hexToRgba(activeColor, 0.4)}`
                : `inset 0 1px 0 rgba(255,255,255,0.95), 0 12px 28px -8px rgba(15,23,42,0.18), 0 0 18px -6px ${hexToRgba(activeColor, 0.25)}`
              : isDark
              ? "0 12px 30px -8px rgba(2,6,23,0.75)"
              : "0 10px 24px -8px rgba(15,23,42,0.14)",
          }}
        >
          {/* Specular top glass sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-75"
            style={{
              background: isDark
                ? `linear-gradient(90deg, transparent 0%, rgba(165, 180, 252, 0.5) 35%, rgba(192, 132, 252, 0.6) 65%, transparent 100%)`
                : `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.95) 50%, transparent 100%)`,
            }}
          />

          {items.map((item) => {
            const Icon = resolveNavIcon(item.icon, item.href);
            const active = isItemActive(item);
            const targetTo =
              item.href.startsWith("#") || item.href.startsWith("/#") ? "/" : item.href || "/";

            const inner = (
              <motion.span
                whileTap={animMode === "none" ? undefined : { scale: 0.92 }}
                className="relative w-full min-w-[44px] min-h-[44px] px-1.5 py-1 rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors"
                style={{
                  color: active
                    ? activeColor
                    : isDark
                    ? "#94a3b8"
                    : "#475569",
                }}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-bottom-nav-pill"
                    aria-hidden="true"
                    className="absolute inset-0.5 -z-10 rounded-full border"
                    style={{
                      borderColor: hexToRgba(activeColor, 0.38),
                      background: isDark
                        ? `linear-gradient(145deg, ${hexToRgba(activeColor, 0.22)}, rgba(168, 85, 247, 0.14))`
                        : `linear-gradient(145deg, ${hexToRgba(activeColor, 0.14)}, rgba(168, 85, 247, 0.08))`,
                      boxShadow:
                        animMode === "glow" || borderGlow
                          ? `0 0 14px -2px ${hexToRgba(activeColor, 0.42)}`
                          : undefined,
                    }}
                    transition={
                      animMode === "spring"
                        ? { type: "spring", stiffness: 360, damping: 28 }
                        : { duration: 0.2 }
                    }
                  />
                )}

                <span className="relative flex items-center justify-center">
                  <Icon className={iconSizeClass} strokeWidth={active ? 2.3 : 1.9} />
                  {item.isExternal && (
                    <ExternalLink className="w-2.5 h-2.5 ml-0.5 opacity-70" />
                  )}
                </span>

                {showLabels && (
                  <span
                    className={`text-[10px] sm:text-[11px] leading-tight max-w-[60px] truncate ${
                      active ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </motion.span>
            );

            if (item.isExternal) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="flex-1 min-w-0 flex justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-full"
                >
                  {inner}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                to={targetTo}
                onClick={(e) => handleNavClick(e, item)}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className="flex-1 min-w-0 flex justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-full"
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </motion.nav>
    </AnimatePresence>
  );
}
