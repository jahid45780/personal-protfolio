import React, {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { usePortfolio, type LoadingScreenConfig } from "@/context/PortfolioContext";

const CinematicIntro3D = lazy(() => import("./CinematicIntro3D"));

const SESSION_INTRO_KEY = "new_prodfolio_intro_session_v1";
const INTRO_TOTAL_MS = 3000;
const INTRO_EXIT_MS = 450;
const INTRO_HOLD_END_MS = INTRO_TOTAL_MS - INTRO_EXIT_MS; // 2550ms -> fades/scales out cleanly by 3000ms

let playedThisMount = false;

const DEFAULT_LOADING_CONFIG: LoadingScreenConfig = {
  enabled: true,
  displayPolicy: "every-session",
  logoText: "JAHID",
  logoImageUrl: "",
  brandName: "MD Jahid Hossain",
  welcomeText: "WELCOME TO MY DIGITAL WORLD",
  backgroundColor: "#04040a",
  primaryAccentColor: "#7c3aed",
  secondaryAccentColor: "#6366f1",
  enable3DAnimation: true,
  enableParticles: true,
  animationSpeed: 1,
  animationIntensity: 1,
  showProgressIndicator: true,
  showPercentage: false,
  minDisplayDurationMs: 2550,
  maxLoadingTimeoutMs: 3000,
  exitTransition: "fade-scale",
  mobileQuality: "auto",
  reducedMotionBehavior: "minimal-fade",
};

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back to CSS cinematic backdrop
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function hasSessionPlayed(): boolean {
  if (playedThisMount) return true;
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(SESSION_INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

function markSessionPlayed(): void {
  playedThisMount = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_INTRO_KEY, "1");
  } catch {
    // Fallback safely to in-memory module flag
  }
}

function detectLowPoweredDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const lowCores =
    typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2;
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;
  const saveData = Boolean(nav.connection?.saveData);
  return lowCores || lowMem || saveData;
}

export default function CinematicLoader() {
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    loadingScreen,
    navbar,
    settings,
    appearance,
    introComplete,
    setIntroComplete,
    loadingPreviewConfig,
    closeLoadingPreview,
  } = usePortfolio();

  const isAdminRoute = location.pathname.startsWith("/admin");
  const isPreview = Boolean(loadingPreviewConfig);

  const activeConfig: LoadingScreenConfig = useMemo(
    () => ({
      ...DEFAULT_LOADING_CONFIG,
      ...(loadingScreen || {}),
      ...(loadingPreviewConfig || {}),
    }),
    [loadingScreen, loadingPreviewConfig]
  );

  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    if (window.location.pathname.startsWith("/admin")) return false;
    return !hasSessionPlayed();
  });

  const [exiting, setExiting] = useState(false);
  const [webglDisabled, setWebglDisabled] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [startTimeMs, setStartTimeMs] = useState<number>(() =>
    typeof performance !== "undefined" ? performance.now() : 0
  );

  const dismissedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const timelineTimerRef = useRef<number | null>(null);
  const isPreviewRef = useRef(isPreview);

  useEffect(() => {
    isPreviewRef.current = isPreview;
  }, [isPreview]);

  useEffect(() => {
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const clearTimers = useCallback(() => {
    if (timelineTimerRef.current !== null) {
      window.clearTimeout(timelineTimerRef.current);
      timelineTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const finishUnmount = useCallback(
    (wasPreview: boolean) => {
      setVisible(false);
      setExiting(false);
      if (wasPreview) {
        closeLoadingPreview();
      } else {
        setIntroComplete(true);
      }
    },
    [closeLoadingPreview, setIntroComplete]
  );

  const dismissIntro = useCallback(
    (immediateSkip = false) => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      clearTimers();

      const wasPreview = isPreviewRef.current;
      if (!wasPreview) {
        markSessionPlayed();
      }

      setExiting(true);
      const exitMs = prefersReducedMotion
        ? 180
        : immediateSkip
        ? 260
        : INTRO_EXIT_MS;

      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null;
        finishUnmount(wasPreview);
      }, exitMs);
    },
    [clearTimers, finishUnmount, prefersReducedMotion]
  );

  const dismissIntroRef = useRef(dismissIntro);
  useEffect(() => {
    dismissIntroRef.current = dismissIntro;
  }, [dismissIntro]);

  // Open when Admin clicks Preview in Dashboard
  useEffect(() => {
    if (!isPreview) return;
    clearTimers();
    dismissedRef.current = false;
    setExiting(false);
    setStartTimeMs(performance.now());
    setVisible(true);
  }, [isPreview, loadingPreviewConfig, clearTimers]);

  // Respect explicit admin disable or admin route without touching session navigation
  useEffect(() => {
    if (isPreview) return;

    if (isAdminRoute) {
      clearTimers();
      setExiting(false);
      setVisible(false);
      if (!introComplete) setIntroComplete(true);
      return;
    }

    if (
      loadingScreen &&
      (loadingScreen.enabled === false || loadingScreen.displayPolicy === "disabled")
    ) {
      clearTimers();
      markSessionPlayed();
      setExiting(false);
      setVisible(false);
      if (!introComplete) setIntroComplete(true);
      return;
    }

    if (!visible && !introComplete) {
      setIntroComplete(true);
    }
  }, [
    isPreview,
    isAdminRoute,
    loadingScreen,
    visible,
    introComplete,
    clearTimers,
    setIntroComplete,
  ]);

  // Exact 3000ms session intro timeline + Escape key accessibility shortcut
  useEffect(() => {
    if (!visible) return;

    if (!isPreview) {
      markSessionPlayed();
    }

    if (exiting) return;

    const holdDuration = prefersReducedMotion ? 1600 : INTRO_HOLD_END_MS;
    timelineTimerRef.current = window.setTimeout(() => {
      dismissIntroRef.current(false);
    }, holdDuration);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissIntroRef.current(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (timelineTimerRef.current !== null) {
        window.clearTimeout(timelineTimerRef.current);
        timelineTimerRef.current = null;
      }
    };
  }, [visible, exiting, isPreview, prefersReducedMotion]);

  if (!visible) {
    return null;
  }

  const effectiveQuality =
    activeConfig.mobileQuality || appearance?.mobile3DQuality || "auto";
  const isLowPower = detectLowPoweredDevice();
  const use3D =
    !webglDisabled &&
    !prefersReducedMotion &&
    !isLowPower &&
    activeConfig.enable3DAnimation !== false &&
    effectiveQuality !== "low";

  const primaryAccent = activeConfig.primaryAccentColor || "#7c3aed";
  const secondaryAccent = activeConfig.secondaryAccentColor || "#6366f1";

  // Pull portfolio brand logo details if configured
  const rawBrandPrimary = (
    navbar?.logo?.text ||
    activeConfig.logoText ||
    "JAHID"
  ).trim();
  const primaryWord =
    rawBrandPrimary.toLowerCase() === "jahid hossain"
      ? "JAHID"
      : rawBrandPrimary || "JAHID";
  const secondaryWord = (
    navbar?.logo?.secondaryText ?? "HOSSAIN"
  ).trim();
  const brandLogoImage =
    activeConfig.logoImageUrl ||
    navbar?.logo?.imageUrl ||
    settings?.logoUrl ||
    "";

  const cssBackdropFallback = (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full opacity-55"
        style={{
          background: `radial-gradient(circle, ${primaryAccent}3d 0%, ${secondaryAccent}1e 42%, transparent 72%)`,
          filter: "blur(32px)",
        }}
      />
      <motion.div
        initial={prefersReducedMotion ? false : { rotate: 0, scale: 0.85, opacity: 0 }}
        animate={
          prefersReducedMotion
            ? { opacity: 0.35 }
            : { rotate: 360, scale: 1, opacity: 0.4 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.4 }
            : {
                rotate: { duration: 14, repeat: Infinity, ease: "linear" },
                scale: { duration: 0.8, ease: "easeOut" },
                opacity: { duration: 0.8 },
              }
        }
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[210px] h-[210px] sm:w-[290px] sm:h-[290px] rounded-full border border-indigo-400/25"
        style={{
          boxShadow: `0 0 40px -10px ${primaryAccent}66, inset 0 0 24px -12px ${secondaryAccent}55`,
        }}
      />
    </div>
  );

  return (
    <motion.div
      key="cinematic-3s-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Introduction"
      initial={{ opacity: 0, scale: 1 }}
      animate={
        exiting
          ? prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 1.04 }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        duration: exiting
          ? prefersReducedMotion
            ? 0.18
            : INTRO_EXIT_MS / 1000
          : prefersReducedMotion
          ? 0.2
          : 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden select-none px-4 sm:px-8 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)] ${
        exiting ? "pointer-events-none" : ""
      }`}
      style={{
        background:
          "radial-gradient(ellipse 85% 70% at 50% 45%, #121024 0%, #090912 42%, #030307 100%)",
      }}
    >
      {/* 3D WebGL Scene (0-3000ms choreography) OR lightweight CSS fallback */}
      {use3D ? (
        <div className="absolute inset-0 pointer-events-none">
          <WebGLErrorBoundary fallback={cssBackdropFallback}>
            <Suspense fallback={cssBackdropFallback}>
              <CinematicIntro3D
                startTimeMs={startTimeMs}
                isMobile={isMobileViewport}
                enableParticles={activeConfig.enableParticles !== false}
                primaryColor={primaryAccent}
                secondaryColor={secondaryAccent}
                onWebglUnavailable={() => setWebglDisabled(true)}
              />
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      ) : (
        cssBackdropFallback
      )}

      {/* Subtle cinematic vignette framing depth-of-field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 28%, rgba(3, 3, 8, 0.72) 100%)",
        }}
      />

      {/* Top utility row: accessible Skip Intro (no backdrop-blur over WebGL) */}
      <div className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between pt-2">
        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-indigo-200/60">
          {isPreview ? "Intro Preview" : primaryWord}
        </span>

        <button
          type="button"
          onClick={() => dismissIntro(true)}
          aria-label={isPreview ? "Close intro preview" : "Skip intro animation"}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide text-slate-200 border border-indigo-300/20 bg-[#0b0d1b]/85 hover:bg-[#171b36] hover:border-indigo-400/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          {isPreview ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Close Preview</span>
            </>
          ) : (
            <>
              <span>Skip Intro</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Center Stage: Brand Logo Reveal (800-2000ms) + Light Sweep (2000-2600ms) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3">
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.88, y: 14 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 0.78,
            duration: prefersReducedMotion ? 0.25 : 0.75,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative flex flex-col items-center"
        >
          {/* Ambient glow behind central logo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-6 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(124, 58, 237, 0.28) 0%, rgba(99, 102, 241, 0.14) 45%, transparent 72%)",
              filter: "blur(24px)",
            }}
          />

          {/* Brand Emblem + Wordmark with Light Sweep Container */}
          <div className="relative overflow-hidden rounded-2xl px-6 py-4 sm:px-9 sm:py-5 border border-white/10 bg-[#080914]/75 shadow-[0_24px_64px_-16px_rgba(99,102,241,0.55)]">
            {/* Subtle top hairline reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(196,181,253,0.75), rgba(129,140,248,0.75), transparent)",
              }}
            />

            <div className="relative z-10 flex items-center gap-3.5 sm:gap-4">
              {brandLogoImage ? (
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-indigo-400/40 shadow-lg shrink-0">
                  <img
                    src={brandLogoImage}
                    alt={`${primaryWord} ${secondaryWord}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center border border-indigo-300/35 shrink-0"
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(49, 46, 129, 0.96) 0%, rgba(17, 24, 39, 0.98) 55%, rgba(88, 28, 135, 0.94) 100%)",
                    boxShadow:
                      "inset 0 1px 1px rgba(255,255,255,0.38), 0 8px 22px -6px rgba(124,58,237,0.65)",
                  }}
                >
                  <span
                    className="font-display font-black text-xl sm:text-2xl leading-none bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(135deg, #ffffff 0%, #e0e7ff 35%, #a5b4fc 65%, #c084fc 100%)",
                    }}
                  >
                    {primaryWord.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex flex-col items-start text-left leading-none">
                <span
                  className="font-display font-black tracking-[0.12em] text-2xl sm:text-4xl md:text-[2.6rem] bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #ffffff 0%, #e0e7ff 32%, #a5b4fc 64%, #c084fc 100%)",
                    filter: "drop-shadow(0 4px 18px rgba(99, 102, 241, 0.45))",
                  }}
                >
                  {primaryWord}
                </span>
                {secondaryWord && (
                  <span className="mt-1.5 font-display font-bold uppercase text-[10px] sm:text-xs tracking-[0.38em] text-indigo-200/85">
                    {secondaryWord}
                  </span>
                )}
              </div>
            </div>

            {/* 2000ms - 2550ms Cinematic Metallic Light Sweep */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ x: "-140%", opacity: 0 }}
                animate={{ x: "180%", opacity: [0, 0.95, 0] }}
                transition={{
                  delay: 1.98,
                  duration: 0.58,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 z-20"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.42) 50%, transparent 100%)",
                }}
              />
            )}
          </div>
        </motion.div>

        {/* Minimal Cinematic Subtitle Line (800-2000ms reveal) */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 1.05,
            duration: prefersReducedMotion ? 0.25 : 0.65,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-6 text-[11px] sm:text-xs md:text-sm font-display font-medium uppercase tracking-[0.28em] sm:tracking-[0.38em] text-slate-200/85"
        >
          WELCOME TO MY DIGITAL WORLD
        </motion.p>
      </div>

      {/* Bottom minimal timeline progress hairline (0 -> 100% over ~2550ms) */}
      <div className="relative z-10 w-full max-w-xs mx-auto pb-2">
        <div className="h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
          <motion.div
            initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0.2 : INTRO_HOLD_END_MS / 1000,
              ease: "linear",
            }}
            style={{
              transformOrigin: "left center",
              background:
                "linear-gradient(90deg, rgba(99,102,241,0.85), rgba(168,85,247,0.95), rgba(224,231,255,0.95))",
            }}
            className="h-full w-full"
          />
        </div>
      </div>
    </motion.div>
  );
}
