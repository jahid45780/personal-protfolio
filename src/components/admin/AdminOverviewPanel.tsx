import { useEffect, useState } from "react";
import {
  Eye,
  FolderGit2,
  Code2,
  Mail,
  FileText,
  Layers,
  MessageSquare,
  Activity,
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

export default function AdminOverviewPanel({
  onNavigateTab,
}: {
  onNavigateTab: (tab: string) => void;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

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
              className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse" />
      </div>
    );
  }

  const stats = data?.stats;
  const kpis = [
    {
      label: "Total Website Views",
      value: stats?.totalViews ?? 0,
      sub: `${stats?.uniqueVisitors ?? 0} unique visitors`,
      icon: Eye,
      tab: "overview",
    },
    {
      label: "Published Projects",
      value: stats?.totalProjects ?? 0,
      sub: "Portfolio showcase",
      icon: FolderGit2,
      tab: "projects",
    },
    {
      label: "Technical Skills",
      value: stats?.totalSkills ?? 0,
      sub: "Categorized stack",
      icon: Code2,
      tab: "skills",
    },
    {
      label: "Contact Messages",
      value: stats?.totalMessages ?? 0,
      sub: `${stats?.unreadMessages ?? 0} unread`,
      icon: Mail,
      tab: "messages",
    },
    {
      label: "Blog Articles",
      value: stats?.totalBlogPosts ?? 0,
      sub: "Engineering notes",
      icon: FileText,
      tab: "blog",
    },
    {
      label: "Active Services",
      value: stats?.totalServices ?? 0,
      sub: `${stats?.totalTestimonials ?? 0} testimonials`,
      icon: Layers,
      tab: "services",
    },
  ];

  const traffic = data?.monthlyTraffic || [];
  const maxViews = Math.max(100, ...traffic.map((t) => t.views || 0));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.tab)}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 hover:border-indigo-500/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="font-display text-3xl font-bold tabular-nums mt-2 text-slate-900 dark:text-white">
                {kpi.value.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {kpi.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Monthly Traffic Bar Chart */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Monthly Visitor Traffic
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Page views vs. unique visitors over recent months
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" /> Unique
            </span>
          </div>
        </div>

        {traffic.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No traffic data recorded yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 items-end h-52 pt-4">
            {traffic.map((item) => {
              const viewsPct = Math.max(8, Math.round((item.views / maxViews) * 100));
              const uniquePct = Math.max(
                6,
                Math.round(((item.uniqueVisitors || 0) / maxViews) * 100)
              );
              return (
                <div key={item.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1.5 h-36">
                    <div
                      title={`${item.views} views`}
                      className="w-5 rounded-t-md bg-indigo-500 transition-all"
                      style={{ height: `${viewsPct}%` }}
                    />
                    <div
                      title={`${item.uniqueVisitors} unique visitors`}
                      className="w-5 rounded-t-md bg-sky-400 transition-all"
                      style={{ height: `${uniquePct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {item.views}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.date}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Messages & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-500" />
              <span>Recent Contact Messages</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("messages")}
              className="text-xs font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
            >
              View all
            </button>
          </div>
          {!data?.recentMessages?.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No contact messages yet. Inquiries submitted via Contact page appear here.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {data.recentMessages.map((msg) => (
                <div key={msg._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate text-slate-900 dark:text-white">
                      {msg.subject || "Portfolio Inquiry"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {msg.name} · {msg.email}
                    </div>
                  </div>
                  <span className="text-xs font-medium capitalize text-indigo-600 dark:text-sky-400 shrink-0">
                    {msg.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h2 className="font-display text-base font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            <span>Recent Activities</span>
          </h2>
          {!data?.recentActivities?.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {data.recentActivities.map((act) => (
                <div key={act._id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {act.action} · {act.entity}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {act.details || act.actorEmail}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                    {act.createdAt ? new Date(act.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
