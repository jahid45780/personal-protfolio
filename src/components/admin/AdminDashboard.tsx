import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Sparkles,
  FolderGit2,
  Code2,
  Briefcase,
  GraduationCap,
  Layers,
  Quote,
  FileText,
  Mail,
  Share2,
  Settings,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Activity,
  Target,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Sliders,
  Bot,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePortfolio } from "@/context/PortfolioContext";
import AdminOverviewPanel from "./AdminOverviewPanel";
import AdminProjectsPanel from "./AdminProjectsPanel";
import AdminNavbarPanel from "./AdminNavbarPanel";
import AdminAppearanceLoadingPanel from "./AdminAppearanceLoadingPanel";
import AdminAiAgentPanel from "./AdminAiAgentPanel";
import AdminIntegrationsPanel from "./AdminIntegrationsPanel";
import AdminStrategyAndSectionsPanel from "./AdminStrategyAndSectionsPanel";
import {
  AdminEducationPanel,
  AdminExperiencePanel,
  AdminServicesPanel,
  AdminSkillsPanel,
  AdminTestimonialsPanel,
} from "./AdminContentPanels";
import { AdminBlogPanel, AdminMessagesPanel } from "./AdminBlogAndMessagesPanel";
import {
  AdminGlobalSettingsPanel,
  AdminHeroAboutPanel,
  AdminSocialAndResumePanel,
} from "./AdminSettingsAndMediaPanel";

interface TabDef {
  id: string;
  label: string;
  group: string;
  icon: typeof LayoutDashboard;
}

const TABS: TabDef[] = [
  { id: "overview", label: "Overview", group: "Workspace", icon: LayoutDashboard },
  { id: "ai-agent", label: "Jahid AI Agent", group: "Workspace", icon: Bot },
  { id: "navbar", label: "Navigation Management", group: "Workspace", icon: Navigation },
  { id: "appearance", label: "Appearance & Loading", group: "Workspace", icon: Sliders },
  { id: "integrations", label: "Integrations & Tracking", group: "Workspace", icon: Activity },
  { id: "hero", label: "Branding, Hero & About", group: "Experience & Brand", icon: Sparkles },
  { id: "strategy", label: "Strategy & Sections", group: "Experience & Brand", icon: Target },
  { id: "projects", label: "Projects", group: "Portfolio Content", icon: FolderGit2 },
  { id: "skills", label: "Skills", group: "Portfolio Content", icon: Code2 },
  { id: "experience", label: "Experience", group: "Portfolio Content", icon: Briefcase },
  { id: "education", label: "Education", group: "Portfolio Content", icon: GraduationCap },
  { id: "services", label: "Services", group: "Portfolio Content", icon: Layers },
  { id: "testimonials", label: "Testimonials", group: "Portfolio Content", icon: Quote },
  { id: "blog", label: "Blog Posts", group: "Portfolio Content", icon: FileText },
  { id: "messages", label: "Messages", group: "Communications", icon: Mail },
  { id: "social", label: "Social & Resume", group: "Communications", icon: Share2 },
  { id: "settings", label: "Site Settings", group: "Communications", icon: Settings },
];

const TAB_GROUPS = ["Workspace", "Experience & Brand", "Portfolio Content", "Communications"];

export default function AdminDashboard() {
  const { admin, isAuthenticated, isLoading, logout } = useAuth();
  const { refreshAll } = usePortfolio();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/admin/login", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const notify = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4200);
  };

  if (isLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-[#070912]">
        <div className="w-72 h-14 rounded-2xl border border-slate-200/70 dark:border-indigo-500/20 bg-white/80 dark:bg-[#0d1222]/80 animate-pulse" />
      </main>
    );
  }

  const currentTabObj = TABS.find((t) => t.id === activeTab) || TABS[0];
  const isDark = resolvedTheme !== "light";
  const adminInitials = (admin?.name || "Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen relative flex bg-[#f4f6fb] dark:bg-[#070912] text-slate-900 dark:text-slate-100 overflow-x-clip">
      {/* Ambient 3D Workspace Atmospheric Lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute -top-32 -left-24 w-[440px] h-[440px] rounded-full blur-3xl opacity-45 dark:opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(99, 102, 241, 0.24) 0%, rgba(168, 85, 247, 0.08) 55%, transparent 75%)",
          }}
        />
        <div
          className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full blur-3xl opacity-35 dark:opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, rgba(56, 189, 248, 0.08) 55%, transparent 75%)",
          }}
        />
      </div>

      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating 3D Glassmorphic Sidebar */}
      <aside
        aria-label="Admin Navigation"
        className={`fixed lg:sticky top-0 lg:top-3 left-0 z-50 h-screen lg:h-[calc(100vh-1.5rem)] shrink-0 lg:ml-3 lg:rounded-2xl border-r lg:border border-slate-200/85 dark:border-indigo-500/20 bg-white/88 dark:bg-[#0c1121]/88 backdrop-blur-xl flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? "w-[268px] lg:w-[82px]" : "w-[268px]"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{
          boxShadow: isDark
            ? "inset 0 1px 0 rgba(255,255,255,0.09), 0 22px 50px -16px rgba(2,6,23,0.85), 0 8px 24px -10px rgba(99,102,241,0.2)"
            : "inset 0 1px 0 rgba(255,255,255,0.95), 0 18px 40px -16px rgba(15,23,42,0.12), 0 6px 20px -10px rgba(99,102,241,0.14)",
        }}
      >
        {/* Top Specular Highlight Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-4 top-0 h-px opacity-75"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(165,180,252,0.5), rgba(192,132,252,0.5), transparent)"
              : "linear-gradient(90deg, transparent, rgba(255,255,255,0.95), transparent)",
          }}
        />

        {/* Sidebar Header / Brand Crest */}
        <div
          className={`h-16 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center shrink-0 ${
            sidebarCollapsed ? "lg:justify-center lg:px-2 px-4 justify-between" : "justify-between px-4"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center border font-display font-black text-sm tracking-tight"
              style={{
                borderColor: isDark ? "rgba(165, 180, 252, 0.35)" : "rgba(99, 102, 241, 0.3)",
                background: isDark
                  ? "linear-gradient(145deg, rgba(79,70,229,0.92), rgba(109,40,217,0.88))"
                  : "linear-gradient(145deg, #4f46e5, #7c3aed)",
                color: "#ffffff",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.32), 0 8px 18px -6px rgba(79,70,229,0.5)",
              }}
            >
              J
            </div>
            <div className={`${sidebarCollapsed ? "lg:hidden" : "block"} min-w-0`}>
              <span className="block font-display font-bold text-sm tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
                Jahid Admin
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
                Portfolio Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors ${
                sidebarCollapsed ? "lg:hidden" : ""
              }`}
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expand Button when collapsed */}
        {sidebarCollapsed && (
          <div className="hidden lg:flex justify-center pt-2.5">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-10 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 overflow-y-auto admin-scrollbar p-2.5 space-y-4">
          {TAB_GROUPS.map((group) => {
            const groupTabs = TABS.filter((t) => t.group === group);
            return (
              <div key={group} className="space-y-1">
                <div
                  className={`px-3 pt-1 pb-0.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500 whitespace-nowrap ${
                    sidebarCollapsed ? "lg:hidden" : "block"
                  }`}
                >
                  {group}
                </div>
                {groupTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      title={sidebarCollapsed ? tab.label : undefined}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSidebarOpen(false);
                      }}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { x: sidebarCollapsed ? 0 : 3, scale: active ? 1 : 1.01 }
                      }
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className={`group relative w-full min-h-[42px] flex items-center rounded-xl text-[13px] font-medium transition-colors ${
                        sidebarCollapsed
                          ? "lg:justify-center lg:px-0 px-3 gap-3"
                          : "px-3 gap-3"
                      } ${
                        active
                          ? "text-white font-semibold"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/55 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-sidebar-active"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl -z-10"
                          style={{
                            background:
                              "linear-gradient(135deg, #4f46e5 0%, #6366f1 52%, #7c3aed 100%)",
                            boxShadow:
                              "inset 0 1px 0 rgba(255,255,255,0.28), 0 10px 20px -8px rgba(79,70,229,0.65)",
                          }}
                        />
                      )}
                      <span
                        className={`flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-transform duration-200 ${
                          active
                            ? "bg-white/18 text-white"
                            : "bg-slate-200/60 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 group-hover:scale-105 group-hover:text-indigo-600 dark:group-hover:text-indigo-300"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`truncate whitespace-nowrap ${
                          sidebarCollapsed ? "lg:hidden" : "block"
                        }`}
                      >
                        {tab.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Bottom Profile & Account Card */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5 shrink-0">
          <div
            className={`flex items-center rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-100/70 dark:bg-slate-900/70 p-2 ${
              sidebarCollapsed ? "lg:justify-center gap-2.5" : "gap-2.5"
            }`}
            style={{
              boxShadow: isDark
                ? "inset 0 1px 0 rgba(255,255,255,0.06)"
                : "inset 0 1px 0 rgba(255,255,255,0.85)",
            }}
          >
            <div
              className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center font-display font-bold text-xs text-white"
              style={{
                background: "linear-gradient(135deg, #4f46e5, #8b5cf6)",
                boxShadow: "0 4px 10px -3px rgba(79,70,229,0.5)",
              }}
            >
              {adminInitials || "JH"}
            </div>
            <div className={`min-w-0 ${sidebarCollapsed ? "lg:hidden" : "block"}`}>
              <div className="text-xs font-semibold truncate text-slate-900 dark:text-white">
                {admin?.name || "Administrator"}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {admin?.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            title={sidebarCollapsed ? "Sign Out" : undefined}
            onClick={async () => {
              await logout();
              navigate("/admin/login", { replace: true });
            }}
            className={`w-full min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200/90 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 transition-all whitespace-nowrap ${
              sidebarCollapsed ? "lg:px-0" : ""
            }`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className={sidebarCollapsed ? "lg:hidden" : "inline"}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Floating 3D Glass Top Navigation Bar */}
        <header
          className="sticky top-0 lg:top-3 z-30 lg:mx-3 lg:mt-3 lg:rounded-2xl border-b lg:border border-slate-200/85 dark:border-indigo-500/20 bg-white/85 dark:bg-[#0c1121]/85 backdrop-blur-xl h-16 px-4 sm:px-6 flex items-center justify-between gap-4"
          style={{
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.09), 0 14px 36px -16px rgba(2,6,23,0.8)"
              : "inset 0 1px 0 rgba(255,255,255,0.95), 0 12px 30px -14px rgba(15,23,42,0.1)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70"
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Admin
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:inline" />
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {currentTabObj.group}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {currentTabObj.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {mounted && (
              <motion.button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
                whileHover={prefersReducedMotion ? undefined : { y: -1.5, scale: 1.04 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                className="w-10 h-10 rounded-xl border flex items-center justify-center overflow-hidden transition-colors"
                style={{
                  borderColor: isDark
                    ? "rgba(165, 180, 252, 0.22)"
                    : "rgba(99, 102, 241, 0.18)",
                  background: isDark
                    ? "linear-gradient(145deg, rgba(30, 41, 59, 0.78), rgba(15, 23, 42, 0.92))"
                    : "linear-gradient(145deg, #ffffff, #eef2ff)",
                  boxShadow: isDark
                    ? "inset 0 1px 0 rgba(255,255,255,0.14), 0 6px 14px -6px rgba(99,102,241,0.35)"
                    : "inset 0 1px 0 rgba(255,255,255,0.95), 0 6px 14px -6px rgba(79,70,229,0.15)",
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.span
                      key="sun"
                      initial={prefersReducedMotion ? false : { rotate: -90, scale: 0.5, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { rotate: 90, scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-amber-300 flex items-center justify-center"
                    >
                      <Sun className="w-4 h-4" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={prefersReducedMotion ? false : { rotate: 90, scale: 0.5, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { rotate: -90, scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-indigo-600 flex items-center justify-center"
                    >
                      <Moon className="w-4 h-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )}

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            >
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all"
                style={{
                  background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 55%, #7c3aed 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 18px -6px rgba(79,70,229,0.55)",
                }}
              >
                <span>View Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </header>

        {/* Main Active Panel Stage */}
        <main className="admin-workspace-content flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className={`mb-6 px-4 py-3.5 rounded-2xl text-sm flex items-center justify-between gap-3 border backdrop-blur-xl shadow-lg ${
                  toast.type === "success"
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                    : "bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/30"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {toast.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span className="font-medium">{toast.msg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === "overview" && (
                <AdminOverviewPanel onNavigateTab={(tab) => setActiveTab(tab)} />
              )}
              {activeTab === "ai-agent" && (
                <AdminAiAgentPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "navbar" && (
                <AdminNavbarPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "appearance" && (
                <AdminAppearanceLoadingPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "integrations" && (
                <AdminIntegrationsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "hero" && (
                <AdminHeroAboutPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "strategy" && (
                <AdminStrategyAndSectionsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "projects" && (
                <AdminProjectsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "skills" && (
                <AdminSkillsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "experience" && (
                <AdminExperiencePanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "education" && (
                <AdminEducationPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "services" && (
                <AdminServicesPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "testimonials" && (
                <AdminTestimonialsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "blog" && (
                <AdminBlogPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "messages" && <AdminMessagesPanel onNotify={notify} />}
              {activeTab === "social" && (
                <AdminSocialAndResumePanel onNotify={notify} onDataChanged={refreshAll} />
              )}
              {activeTab === "settings" && (
                <AdminGlobalSettingsPanel onNotify={notify} onDataChanged={refreshAll} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
