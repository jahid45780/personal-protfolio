import React, { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { NavbarConfigData } from "@/context/PortfolioContext";

interface Jahid3DLogoProps {
  logo: NavbarConfigData["logo"];
  isDark: boolean;
  mobileSize?: "sm" | "md" | "lg";
  accentColor?: string;
  onClick?: () => void;
}

const DESKTOP_SIZE_CLASSES: Record<string, string> = {
  sm: "sm:text-[1.2rem]",
  md: "sm:text-[1.45rem]",
  lg: "sm:text-[1.72rem]",
};

const MOBILE_SIZE_CLASSES: Record<string, string> = {
  sm: "text-[1.1rem]",
  md: "text-[1.24rem]",
  lg: "text-[1.38rem]",
};

const CREST_SIZE_CLASSES: Record<string, string> = {
  sm: "w-7 h-7 sm:w-8 sm:h-8",
  md: "w-8 h-8 sm:w-9 sm:h-9",
  lg: "w-9 h-9 sm:w-10 sm:h-10",
};

const TYPOGRAPHY_CLASSES: Record<string, string> = {
  outfit: "font-display font-black tracking-[0.07em]",
  display: "font-display font-extrabold tracking-[0.14em] uppercase",
  editorial: "font-display font-bold tracking-[0.02em]",
  mono: "font-mono font-bold tracking-[0.08em]",
};

export default function Jahid3DLogo({
  logo,
  isDark,
  mobileSize = "sm",
  onClick,
}: Jahid3DLogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const enable3D = (logo?.enable3D ?? true) && !prefersReducedMotion;
  const enableAnimation = (logo?.enableAnimation ?? true) && !prefersReducedMotion;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.5 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-13, 13]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [11, -11]);
  const glintTranslateX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);

  const rawPrimary = (logo?.text || "JAHID").trim();
  const rawSecondary = (logo?.secondaryText ?? "HOSSAIN").trim();

  // Preserve smart split if legacy DB record still holds "Jahid Hossain"
  const isLegacyCombined = rawPrimary.toLowerCase() === "jahid hossain";
  const primaryWord = isLegacyCombined ? "JAHID" : rawPrimary || "JAHID";
  const secondaryWord = isLegacyCombined
    ? rawSecondary || "HOSSAIN"
    : rawSecondary;

  const sizeKey = logo?.size || "md";
  const desktopSizeClass = DESKTOP_SIZE_CLASSES[sizeKey] || DESKTOP_SIZE_CLASSES.md;
  const mobileSizeClass = MOBILE_SIZE_CLASSES[mobileSize] || MOBILE_SIZE_CLASSES.sm;
  const crestSizeClass = CREST_SIZE_CLASSES[sizeKey] || CREST_SIZE_CLASSES.md;
  const typoClass =
    TYPOGRAPHY_CLASSES[logo?.typography || "outfit"] || TYPOGRAPHY_CLASSES.outfit;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3D || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const extrusionShadow = enable3D
    ? isDark
      ? [
          "0 1px 0 #4f46e5",
          "0 2px 0 #4338ca",
          "0 3px 0 #3730a3",
          "0 4px 0 #1e1b4b",
          "0 8px 18px rgba(99, 102, 241, 0.42)",
        ].join(", ")
      : [
          "0 1px 0 #6366f1",
          "0 2px 0 #4f46e5",
          "0 3px 0 #3730a3",
          "0 4px 0 #312e81",
          "0 8px 16px rgba(79, 70, 229, 0.28)",
        ].join(", ")
    : "none";

  const faceGradient = isDark
    ? "linear-gradient(135deg, #ffffff 0%, #e0e7ff 30%, #a5b4fc 58%, #c084fc 84%, #f5f3ff 100%)"
    : "linear-gradient(135deg, #0f172a 0%, #312e81 36%, #4f46e5 68%, #7e22ce 100%)";

  const secondaryGradient = isDark
    ? "linear-gradient(90deg, #a5b4fc 0%, #c084fc 50%, #818cf8 100%)"
    : "linear-gradient(90deg, #4338ca 0%, #7c3aed 55%, #4f46e5 100%)";

  return (
    <Link
      to={logo?.link || "/"}
      onClick={onClick}
      aria-label={`${primaryWord}${secondaryWord ? ` ${secondaryWord}` : ""} — Home`}
      className="group relative inline-flex items-center whitespace-nowrap shrink-0 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl"
    >
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="py-1 px-1"
        style={{ perspective: enable3D ? "900px" : undefined }}
      >
        <motion.div
          animate={
            enableAnimation
              ? { y: [0, -2, 0] }
              : undefined
          }
          transition={
            enableAnimation
              ? { duration: 5.2, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
          style={{
            rotateX: enable3D ? rotateX : 0,
            rotateY: enable3D ? rotateY : 0,
            transformStyle: enable3D ? "preserve-3d" : undefined,
          }}
          className="relative flex items-center gap-2.5 sm:gap-3"
        >
          {/* Custom CSS 3D Prism Monogram OR Uploaded Brand Image */}
          {logo?.imageUrl ? (
            <div
              className={`${crestSizeClass} relative rounded-xl overflow-hidden border border-indigo-400/40 shadow-lg shadow-indigo-500/20 shrink-0`}
              style={{
                transform: enable3D ? "translateZ(10px)" : undefined,
              }}
            >
              <img
                src={logo.imageUrl}
                alt={primaryWord}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className={`${crestSizeClass} relative shrink-0 flex items-center justify-center`}
              style={{
                transformStyle: enable3D ? "preserve-3d" : undefined,
                transform: enable3D ? "translateZ(8px)" : undefined,
              }}
            >
              {/* Back extruded depth plate */}
              <div
                className="absolute inset-0 rounded-xl opacity-85 transition-transform duration-300 group-hover:scale-105"
                style={{
                  transform: enable3D
                    ? "translate3d(2px, 3px, -8px) rotate(-6deg)"
                    : "translate(2px, 2px)",
                  background:
                    "linear-gradient(135deg, #4338ca 0%, #6d28d9 60%, #312e81 100%)",
                  boxShadow: "0 8px 18px -4px rgba(99, 102, 241, 0.5)",
                }}
              />
              {/* Main metallic prism face */}
              <div
                className="relative w-full h-full rounded-xl flex items-center justify-center overflow-hidden border transition-transform duration-300 group-hover:-translate-y-0.5"
                style={{
                  transform: enable3D ? "translateZ(6px)" : undefined,
                  borderColor: isDark
                    ? "rgba(196, 181, 253, 0.45)"
                    : "rgba(99, 102, 241, 0.45)",
                  background: isDark
                    ? "linear-gradient(145deg, rgba(49, 46, 129, 0.95) 0%, rgba(17, 24, 39, 0.96) 55%, rgba(88, 28, 135, 0.92) 100%)"
                    : "linear-gradient(145deg, #ffffff 0%, #eef2ff 55%, #e9d5ff 100%)",
                  boxShadow: isDark
                    ? "inset 0 1px 1px rgba(255,255,255,0.38), inset 0 -2px 4px rgba(15,23,42,0.7), 0 6px 14px -3px rgba(99,102,241,0.45)"
                    : "inset 0 1px 1px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(99,102,241,0.18), 0 6px 14px -3px rgba(79,70,229,0.25)",
                }}
              >
                {/* Specular reflection diagonal sheen */}
                <motion.span
                  style={{
                    x: enable3D ? glintTranslateX : 0,
                  }}
                  className="pointer-events-none absolute -inset-y-2 w-5 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-60 group-hover:opacity-95 transition-opacity"
                />
                {/* Beveled initial */}
                <span
                  className="font-display font-black text-base sm:text-lg leading-none tracking-tight"
                  style={{
                    backgroundImage: faceGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: isDark
                      ? "drop-shadow(0 1px 2px rgba(0,0,0,0.6))"
                      : "drop-shadow(0 1px 1px rgba(79,70,229,0.22))",
                  }}
                >
                  {primaryWord.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          )}

          {/* Stacked 3D Extruded Wordmark */}
          <div
            className="flex flex-col justify-center leading-none"
            style={{
              transformStyle: enable3D ? "preserve-3d" : undefined,
            }}
          >
            <div className="relative inline-block">
              {/* Layer 1: Solid 3D Extrusion & Depth Shadow */}
              <span
                aria-hidden="true"
                className={`block leading-[0.95] ${typoClass} ${mobileSizeClass} ${desktopSizeClass}`}
                style={{
                  color: isDark ? "#312e81" : "#3730a3",
                  textShadow: extrusionShadow,
                  transform: enable3D ? "translateZ(-4px)" : undefined,
                }}
              >
                {primaryWord}
              </span>

              {/* Layer 2: Glossy Metallic Gradient Foreground Face */}
              <span
                className={`absolute inset-0 block leading-[0.95] ${typoClass} ${mobileSizeClass} ${desktopSizeClass}`}
                style={{
                  backgroundImage: faceGradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  transform: enable3D ? "translateZ(8px)" : undefined,
                }}
              >
                {primaryWord}
              </span>
            </div>

            {secondaryWord ? (
              <div
                className="flex items-center gap-1.5 mt-1"
                style={{
                  transform: enable3D ? "translateZ(4px)" : undefined,
                }}
              >
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-[1.5px] w-3 rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(129,140,248,0.9), rgba(192,132,252,0.9))",
                  }}
                />
                <span
                  className="font-display font-bold uppercase text-[8.5px] sm:text-[9.5px] tracking-[0.34em] leading-none"
                  style={{
                    backgroundImage: secondaryGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {secondaryWord}
                </span>
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </Link>
  );
}
