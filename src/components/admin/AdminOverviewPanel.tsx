import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Eye,
  FolderGit2,
  Code2,
  Mail,
  FileText,
  Layers,
  MessageSquare,
  Activity,
  ArrowUpRight,
  BarChart3,
} from "lucide-react";
import { api } from "@/lib/api";

interface OverviewData {
  stats: {
    totalViews: number;
    uniqueVisitors: number;
    totalProjects: number;
    totalSkills: number;
    totalMessages: number;
    unreadMessages: number;
    totalBlogPosts: number;
    totalServices: number;
    totalTestimonials: number;
  };
  monthlyTraffic: Array<{
    _id: string;
    date: string;
    views: number;
    uniqueVisitors: number;
    topRoute: string;
  }>;
  recentActivities: Array<{
    _id: string;
    action: string;
    entity: string;
    actorEmail: string;
    details: string;
    createdAt: string;
  }>;
  recentMessages: Array<{
    _id: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    createdAt: string;
  }>;
}

interface KpiItem {
  label: string;
  value: number;
  sub: string;
  icon: typeof Eye;
  tab: string;
  accentGradient: string;
  iconTintDark: string;
  iconTintLight: string;
  glowRgba: string;
}

function AnimatedCounter({ value }: { value: number }) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => (prefersReducedMotion ? value : 0));

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(value);
      return;
    }
    let frameId = 0;
    const duration = 650;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, prefersReducedMotion]);

  return <>{display.toLocaleString()}</>;
}

function KpiCard3D({
  kpi,
  index,
  isDark,
  onClick,
}: {
  kpi: KpiItem;
  index: number;
  isDark: boolean;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const Icon = kpi.icon;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.5 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}% ${spotY}%, ${kpi.glowRgba}, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px - 0.5);
    rawY.set(py - 0.5);
    spotX.set(px * 100);
    spotY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    spotX.set(50);
    spotY.set(50);
  };

  return (
    <div style={prefersReducedMotion ? undefined : { perspective: "900px" }}>
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.045, ease: [0.16, 1, 0.3, 1] }}
        whileHover={prefersReducedMotion ? undefined : { y: -4 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        style={{
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          transformStyle: prefersReducedMotion ? undefined : "preserve-3d",
          boxShadow: isDark
            ? "inset 0 1px 0 rgba(255,255,255,0.09), 0 16px 34px -16px rgba(2,6,23,0.8), 0 6px 18px -10px rgba(99,102,241,0.18)"
            : "inset 0 1px 0 rgba(255,255,255,0.95), 0 14px 30px -16px rgba(15,23,42,0.12), 0 6px 18px -10px rgba(99,102,241,0.12)",
        }}
        className="group relative w-full text-left rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white/88 dark:bg-[#0d1326]/82 backdrop-blur-xl p-5 overflow-hidden hover:border-indigo-500/45 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {/* Cursor-responsive soft gradient spotlight */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        )}

        {/* Top Specular Edge */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-6 top-0 h-[1.5px] opacity-60 group-hover:opacity-100 transition-opacity bg-gradient-to-r ${kpi.accentGradient}`}
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </span>
            <div className="font-display text-3xl sm:text-[2rem] font-bold tabular-nums tracking-tight text-slate-900 dark:text-white pt-1">
              <AnimatedCounter value={kpi.value} />
            </div>
          </div>

          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-200 group-hover:scale-105 ${
              isDark ? kpi.iconTintDark : kpi.iconTintLight
            }`}
            style={{
              transform: prefersReducedMotion ? undefined : "translateZ(12px)",
              boxShadow: isDark
                ? "inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 16px -6px rgba(2,6,23,0.7)"
                : "inset 0 1px 0 rgba(255,255,255,0.95), 0 8px 16px -6px rgba(79,70,229,0.16)",
            }}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>

        <div className="relative z-10 mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">{kpi.sub}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
        </div>
      </motion.button>
    </div>
  );
}

export default function AdminOverviewPanel({
  onNavigateTab,
}: {
  onNavigateTab: (tab: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    api
      .get<OverviewData>("/admin/overview")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl border border-slate-200/80 dark:border-indigo-500/15 bg-white/75 dark:bg-[#0d1326]/70 p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="flex justify-between items-center">
                <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-7 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
        <div className="h-80 rounded-2xl border border-slate-200/80 dark:border-indigo-500/15 bg-white/75 dark:bg-[#0d1326]/70 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-60 rounded-2xl border border-slate-200/80 dark:border-indigo-500/15 bg-white/75 dark:bg-[#0d1326]/70 animate-pulse" />
          <div className="h-60 rounded-2xl border border-slate-200/80 dark:border-indigo-500/15 bg-white/75 dark:bg-[#0d1326]/70 animate-pulse" />
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const kpis: KpiItem[] = [
    {
      label: "Total Website Views",
      value: stats?.totalViews ?? 0,
      sub: `${(stats?.uniqueVisitors ?? 0).toLocaleString()} unique visitors`,
      icon: Eye,
      tab: "overview",
      accentGradient: "from-transparent via-indigo-500 to-transparent",
      iconTintDark: "bg-indigo-500/15 border-indigo-400/30 text-indigo-300",
      iconTintLight: "bg-indigo-50 border-indigo-200 text-indigo-600",
      glowRgba: "rgba(99, 102, 241, 0.14)",
    },
    {
      label: "Published Projects",
      value: stats?.totalProjects ?? 0,
      sub: "Portfolio showcase",
      icon: FolderGit2,
      tab: "projects",
      accentGradient: "from-transparent via-violet-500 to-transparent",
      iconTintDark: "bg-violet-500/15 border-violet-400/30 text-violet-300",
      iconTintLight: "bg-violet-50 border-violet-200 text-violet-600",
      glowRgba: "rgba(139, 92, 246, 0.14)",
    },
    {
      label: "Technical Skills",
      value: stats?.totalSkills ?? 0,
      sub: "Categorized stack",
      icon: Code2,
      tab: "skills",
      accentGradient: "from-transparent via-sky-400 to-transparent",
      iconTintDark: "bg-sky-500/15 border-sky-400/30 text-sky-300",
      iconTintLight: "bg-sky-50 border-sky-200 text-sky-600",
      glowRgba: "rgba(56, 189, 248, 0.14)",
    },
    {
      label: "Contact Messages",
      value: stats?.totalMessages ?? 0,
      sub: `${stats?.unreadMessages ?? 0} unread inquiries`,
      icon: Mail,
      tab: "messages",
      accentGradient: "from-transparent via-emerald-400 to-transparent",
      iconTintDark: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300",
      iconTintLight: "bg-emerald-50 border-emerald-200 text-emerald-600",
      glowRgba: "rgba(16, 185, 129, 0.13)",
    },
    {
      label: "Blog Articles",
      value: stats?.totalBlogPosts ?? 0,
      sub: "Articles, video & photo posts",
      icon: FileText,
      tab: "blog",
      accentGradient: "from-transparent via-purple-400 to-transparent",
      iconTintDark: "bg-purple-500/15 border-purple-400/30 text-purple-300",
      iconTintLight: "bg-purple-50 border-purple-200 text-purple-600",
      glowRgba: "rgba(168, 85, 247, 0.14)",
    },
    {
      label: "Active Services",
      value: stats?.totalServices ?? 0,
      sub: `${stats?.totalTestimonials ?? 0} client testimonials`,
      icon: Layers,
      tab: "services",
      accentGradient: "from-transparent via-amber-400 to-transparent",
      iconTintDark: "bg-amber-500/15 border-amber-400/30 text-amber-300",
      iconTintLight: "bg-amber-50 border-amber-200 text-amber-600",
      glowRgba: "rgba(245, 158, 11, 0.12)",
    },
  ];

  const traffic = data?.monthlyTraffic || [];
  const maxViews = Math.max(100, ...traffic.map((t) => Math.max(t.views || 0, t.uniqueVisitors || 0)));
  const midViews = Math.round(maxViews / 2);

  return (
    <div className="space-y-6">
      {/* 3D Interactive KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {kpis.map((kpi, index) => (
          <KpiCard3D
            key={kpi.label}
            kpi={kpi}
            index={index}
            isDark={isDark}
            onClick={() => onNavigateTab(kpi.tab)}
          />
        ))}
      </div>

      {/* Advanced 3D Monthly Visitor Traffic Chart */}
      <section
        aria-label="Monthly Visitor Traffic"
        className="rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white/88 dark:bg-[#0d1326]/82 backdrop-blur-xl p-5 sm:p-6 relative overflow-hidden"
        style={{
          boxShadow: isDark
            ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 18px 40px -18px rgba(2,6,23,0.85)"
            : "inset 0 1px 0 rgba(255,255,255,0.95), 0 14px 34px -16px rgba(15,23,42,0.1)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                isDark
                  ? "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"
                  : "bg-indigo-50 border-indigo-200 text-indigo-600"
              }`}
            >
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Monthly Visitor Traffic
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Page views compared against unique visitors across recent months
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm"
                style={{
                  background: "linear-gradient(180deg, #818cf8 0%, #4f46e5 100%)",
                  boxShadow: "0 2px 6px rgba(79,70,229,0.45)",
                }}
              />
              <span>Views</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm"
                style={{
                  background: "linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)",
                  boxShadow: "0 2px 6px rgba(56,189,248,0.4)",
                }}
              />
              <span>Unique Visitors</span>
            </span>
          </div>
        </div>

        {traffic.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
            No traffic data recorded yet. Visits to your public portfolio appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto admin-scrollbar pb-2">
            <div className="min-w-[540px] pt-12 pb-2 px-2 relative">
              {/* Y-axis scale + horizontal reference lines */}
              <div className="relative h-48 flex">
                <div className="w-11 shrink-0 flex flex-col justify-between text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 pr-2 text-right select-none">
                  <span>{maxViews.toLocaleString()}</span>
                  <span>{midViews.toLocaleString()}</span>
                  <span>0</span>
                </div>

                <div className="relative flex-1 flex items-end justify-around gap-3 border-b border-slate-200 dark:border-slate-800">
                  {/* Horizontal Gridlines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-slate-200/80 dark:border-slate-800/80"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-slate-200/80 dark:border-slate-800/80"
                  />

                  {traffic.map((item, idx) => {
                    const viewsPct = Math.max(6, Math.round((item.views / maxViews) * 100));
                    const uniquePct = Math.max(
                      4,
                      Math.round(((item.uniqueVisitors || 0) / maxViews) * 100)
                    );
                    const isActive = hoveredMonth === item.date;

                    return (
                      <div
                        key={item.date}
                        tabIndex={0}
                        onMouseEnter={() => setHoveredMonth(item.date)}
                        onMouseLeave={() => setHoveredMonth(null)}
                        onFocus={() => setHoveredMonth(item.date)}
                        onBlur={() => setHoveredMonth(null)}
                        className="relative flex-1 max-w-[100px] h-full flex flex-col items-center justify-end group outline-none cursor-pointer"
                      >
                        {/* Floating Glass Tooltip */}
                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.96 }}
                              transition={{ duration: 0.15 }}
                              className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 z-20 min-w-[155px] rounded-xl border border-slate-200 dark:border-indigo-500/35 bg-white/95 dark:bg-[#090e1d]/95 backdrop-blur-xl px-3 py-2 shadow-xl text-left"
                            >
                              <div className="text-[11px] font-semibold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                                <span>{item.date}</span>
                                {item.topRoute ? (
                                  <span className="font-mono text-[10px] text-indigo-500 dark:text-indigo-300 truncate max-w-[72px]">
                                    {item.topRoute}
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-1 space-y-0.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                                <div className="flex justify-between gap-3">
                                  <span>Views</span>
                                  <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                                    {item.views.toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                  <span>Unique</span>
                                  <span className="font-semibold text-sky-600 dark:text-sky-300">
                                    {(item.uniqueVisitors || 0).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Hover Column Highlight */}
                        <div
                          aria-hidden="true"
                          className={`absolute inset-y-0 inset-x-1 rounded-t-xl transition-opacity duration-200 ${
                            isActive ? "opacity-100" : "opacity-0"
                          } bg-indigo-500/[0.06] dark:bg-indigo-400/[0.08]`}
                        />

                        {/* 3D Extruded Grouped Bars */}
                        <div className="relative z-10 w-full h-full flex items-end justify-center gap-2 pb-px">
                          {/* Views Bar */}
                          <motion.div
                            initial={prefersReducedMotion ? false : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{
                              duration: 0.48,
                              delay: idx * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{
                              height: `${viewsPct}%`,
                              transformOrigin: "bottom",
                              background:
                                "linear-gradient(180deg, #818cf8 0%, #6366f1 48%, #4338ca 100%)",
                              boxShadow: isActive
                                ? "inset 0 1px 0 rgba(255,255,255,0.45), 4px 0 0 rgba(49,46,129,0.55), 0 10px 20px -4px rgba(99,102,241,0.55)"
                                : "inset 0 1px 0 rgba(255,255,255,0.35), 3px 0 0 rgba(49,46,129,0.42)",
                            }}
                            className="relative w-5 sm:w-6 rounded-t-md transition-shadow duration-200 group-hover:brightness-110"
                          >
                            {/* Top 3D specular bevel */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-1 rounded-t-md bg-white/35"
                            />
                          </motion.div>

                          {/* Unique Visitors Bar */}
                          <motion.div
                            initial={prefersReducedMotion ? false : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{
                              duration: 0.48,
                              delay: idx * 0.06 + 0.05,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{
                              height: `${uniquePct}%`,
                              transformOrigin: "bottom",
                              background:
                                "linear-gradient(180deg, #67e8f9 0%, #38bdf8 48%, #0284c7 100%)",
                              boxShadow: isActive
                                ? "inset 0 1px 0 rgba(255,255,255,0.5), 4px 0 0 rgba(12,74,110,0.45), 0 10px 20px -4px rgba(56,189,248,0.5)"
                                : "inset 0 1px 0 rgba(255,255,255,0.38), 3px 0 0 rgba(12,74,110,0.35)",
                            }}
                            className="relative w-5 sm:w-6 rounded-t-md transition-shadow duration-200 group-hover:brightness-110"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-1 rounded-t-md bg-white/40"
                            />
                          </motion.div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* X-axis Labels & Metric Readouts */}
              <div className="flex mt-2.5">
                <div className="w-11 shrink-0" />
                <div className="flex-1 flex justify-around gap-3">
                  {traffic.map((item) => (
                    <div key={item.date} className="flex-1 max-w-[100px] text-center">
                      <div className="text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                        {item.views.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.date}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Recent Messages & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white/88 dark:bg-[#0d1326]/82 backdrop-blur-xl p-6 space-y-4"
          style={{
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 16px 36px -18px rgba(2,6,23,0.8)"
              : "inset 0 1px 0 rgba(255,255,255,0.95), 0 14px 30px -16px rgba(15,23,42,0.1)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold flex items-center gap-2.5 text-slate-900 dark:text-white">
              <span className="w-8 h-8 rounded-lg bg-indigo-500/12 border border-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </span>
              <span>Recent Contact Messages</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("messages")}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          {!data?.recentMessages?.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No contact messages yet. Inquiries submitted via the Contact page appear here.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {data.recentMessages.map((msg) => (
                <div
                  key={msg._id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-indigo-500/[0.03] px-1.5 -mx-1.5 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate text-slate-900 dark:text-white">
                      {msg.subject || "Portfolio Inquiry"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {msg.name} · {msg.email}
                    </div>
                  </div>
                  <span className="text-xs font-medium capitalize text-indigo-600 dark:text-indigo-300 shrink-0">
                    {msg.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          className="rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white/88 dark:bg-[#0d1326]/82 backdrop-blur-xl p-6 space-y-4"
          style={{
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 16px 36px -18px rgba(2,6,23,0.8)"
              : "inset 0 1px 0 rgba(255,255,255,0.95), 0 14px 30px -16px rgba(15,23,42,0.1)",
          }}
        >
          <h2 className="font-display text-base font-bold flex items-center gap-2.5 text-slate-900 dark:text-white">
            <span className="w-8 h-8 rounded-lg bg-violet-500/12 border border-violet-500/20 text-violet-600 dark:text-violet-300 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </span>
            <span>Recent Activities</span>
          </h2>

          {!data?.recentActivities?.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {data.recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="py-2.5 flex items-start justify-between gap-3 hover:bg-indigo-500/[0.03] px-1.5 -mx-1.5 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {act.action} · {act.entity}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {act.details || act.actorEmail}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0 pt-0.5">
                    {act.createdAt ? new Date(act.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
