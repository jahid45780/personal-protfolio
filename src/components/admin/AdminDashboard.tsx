import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePortfolio } from "@/context/PortfolioContext";
import AdminOverviewPanel from "./AdminOverviewPanel";
import AdminProjectsPanel from "./AdminProjectsPanel";
import AdminNavbarPanel from "./AdminNavbarPanel";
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

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "navbar", label: "Navbar & Footer", icon: Navigation },
  { id: "integrations", label: "Integrations & Tracking", icon: Activity },
  { id: "hero", label: "Branding, Hero & About", icon: Sparkles },
  { id: "strategy", label: "Strategy & Sections", icon: Target },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "services", label: "Services", icon: Layers },
  { id: "testimonials", label: "Testimonials", icon: Quote },
  { id: "blog", label: "Blog Posts", icon: FileText },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "social", label: "Social & Resume", icon: Share2 },
  { id: "settings", label: "Site Settings", icon: Settings },
];

export default function AdminDashboard() {
  const { admin, isAuthenticated, isLoading, logout } = useAuth();
  const { refreshAll } = usePortfolio();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/admin/login", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const notify = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4000);
  };

  if (isLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="w-64 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </main>
    );
  }

  const currentTabObj = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070912] text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Responsive Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f1c] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="font-display font-bold text-base tracking-tight">
            Portfolio Admin
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-semibold truncate">{admin?.name}</div>
            <div className="text-slate-500 truncate">{admin?.email}</div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate("/admin/login", { replace: true });
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b0f1c]/90 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>Admin</span>
              <span>/</span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {currentTabObj.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {toast && (
            <div
              className={`mb-6 px-4 py-3 rounded-xl text-sm flex items-center gap-2 border ${
                toast.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  : "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{toast.msg}</span>
            </div>
          )}

          {activeTab === "overview" && (
            <AdminOverviewPanel onNavigateTab={(tab) => setActiveTab(tab)} />
          )}
          {activeTab === "navbar" && (
            <AdminNavbarPanel onNotify={notify} onDataChanged={refreshAll} />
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
        </main>
      </div>
    </div>
  );
}
