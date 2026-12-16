import { useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import Hero3DCanvas from "./Hero3DCanvas";
import { usePortfolio } from "@/context/PortfolioContext";

export default function UnifiedThreeBackdrop() {
  const location = useLocation();
  const { resolvedTheme } = useTheme();
  const {
    settings,
    navbar,
    appearance,
    heroRightMode,
    introComplete,
    loadingPreviewConfig,
  } = usePortfolio();

  const isDark = resolvedTheme !== "light";
  const isHome = location.pathname === "/";
  const globalAnim =
    (appearance?.animationsEnabled ?? true) && (settings?.animationsEnabled ?? true);
  const heroEnabled = settings?.hero?.enable3DHero ?? true;
  const navThreeD = navbar?.threeD;
  const nav3DEnabled = navThreeD?.enabled ?? true;
  const navHeight = navbar?.design?.height ?? 64;

  // Keep single WebGL context while cinematic 3D intro / live preview is open
  if (!introComplete || loadingPreviewConfig) {
    return null;
  }

  // Determine whether the single shared WebGL scene should be active
  const activeOnHero = isHome && (heroEnabled || nav3DEnabled);
  const activeOnSubpage = !isHome && nav3DEnabled;

  if (!activeOnHero && !activeOnSubpage) {
    return null;
  }

  const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;
  const showSculpture = isHome && heroEnabled && heroRightMode === "3d";
  const showParticles =
    (isSmallScreen ? appearance?.mobileParticlesEnabled ?? true : true) &&
    (nav3DEnabled ? navThreeD?.particlesVisible ?? true : isHome);
  const animateBackground = globalAnim && (navThreeD?.backgroundAnimation ?? true);
  const combinedIntensity = isHome
    ? settings?.hero?.hero3DIntensity ?? navThreeD?.intensity ?? 1
    : navThreeD?.intensity ?? 1;
  const speed = navThreeD?.speed ?? 1;
  const opacity = isHome ? 1 : navThreeD?.opacity ?? 0.72;

  const isSticky = navbar?.behavior?.sticky !== false;
  const isFloating = navbar?.design?.floating !== false;
  const subpageHeight = isFloating ? navHeight + 28 : navHeight;

  return (
    <div
      aria-hidden="true"
      className={
        isHome
          ? "absolute top-0 inset-x-0 h-[100svh] min-h-[580px] max-h-[960px] pointer-events-none z-0 overflow-hidden"
          : `${isSticky ? "fixed" : "absolute"} top-0 inset-x-0 pointer-events-none z-30 overflow-hidden`
      }
      style={
        isHome
          ? undefined
          : {
              height: `${subpageHeight}px`,
              maskImage: isFloating
                ? "linear-gradient(to bottom, black 68%, transparent 100%)"
                : undefined,
              WebkitMaskImage: isFloating
                ? "linear-gradient(to bottom, black 68%, transparent 100%)"
                : undefined,
            }
      }
    >
      <Hero3DCanvas
        mode={isHome ? "hero" : "navbar"}
        intensity={combinedIntensity}
        speed={speed}
        opacity={opacity}
        isDark={isDark}
        showSculpture={showSculpture}
        showParticles={showParticles}
        animateBackground={animateBackground}
        quality={appearance?.mobile3DQuality || "auto"}
        primaryColor={appearance?.accentColor || "#6366f1"}
        secondaryColor={appearance?.secondaryAccentColor || "#38bdf8"}
      />

      {/* Soft mobile/edge gradient scrim on Home so hero copy always keeps crisp contrast */}
      {isHome && (
        <div
          className="absolute inset-0 pointer-events-none lg:hidden"
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(7,9,18,0.65) 0%, rgba(7,9,18,0.45) 55%, rgba(7,9,18,0.85) 100%)"
              : "linear-gradient(180deg, rgba(248,250,252,0.72) 0%, rgba(248,250,252,0.45) 55%, rgba(248,250,252,0.85) 100%)",
          }}
        />
      )}
    </div>
  );
}
