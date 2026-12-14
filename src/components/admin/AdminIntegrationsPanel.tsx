import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Save,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

interface IntegrationsAdminConfig {
  facebookPixel: {
    enabled: boolean;
    pixelId: string;
    trackPageView: boolean;
    trackViewContent: boolean;
    trackContact: boolean;
    trackLead: boolean;
    lastTestedAt: string | null;
    lastStatus: "untested" | "verified" | "invalid";
  };
  googleTagManager: {
    enabled: boolean;
    containerId: string;
    trackPageViews: boolean;
    trackRouteChanges: boolean;
    trackContactSubmit: boolean;
    trackProjectViews: boolean;
    trackCtaClicks: boolean;
    trackResumeDownloads: boolean;
    lastTestedAt: string | null;
    lastStatus: "untested" | "verified" | "invalid";
  };
  consent: {
    requireConsent: boolean;
    bannerTitle: string;
    bannerMessage: string;
    acceptLabel: string;
    declineLabel: string;
  };
  updatedBy?: string;
  updatedAt?: string;
}

interface TestDiagnostics {
  facebookPixel: {
    configured: boolean;
    enabled: boolean;
    status: string;
    activeEvents: string[];
    message: string;
  };
  googleTagManager: {
    configured: boolean;
    enabled: boolean;
    status: string;
    activeEvents: string[];
    message: string;
  };
}

type IntegrationTab = "pixel" | "gtm" | "status" | "events" | "consent" | "docs";

const INTEGRATION_TABS: Array<{ id: IntegrationTab; label: string }> = [
  { id: "pixel", label: "Facebook Pixel" },
  { id: "gtm", label: "Google Tag Manager" },
  { id: "status", label: "Analytics Status" },
  { id: "events", label: "Tracking Events" },
  { id: "consent", label: "Consent Settings" },
  { id: "docs", label: "Documentation" },
];

export default function AdminIntegrationsPanel({ onNotify, onDataChanged }: Props) {
  const [activeTab, setActiveTab] = useState<IntegrationTab>("pixel");
  const [config, setConfig] = useState<IntegrationsAdminConfig | null>(null);
  const [diagnostics, setDiagnostics] = useState<TestDiagnostics | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await api.get<IntegrationsAdminConfig>("/integrations/admin");
      setConfig(res.data);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to load integrations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const saveChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const res = await api.patch<IntegrationsAdminConfig>("/integrations/admin", {
        facebookPixel: {
          enabled: config.facebookPixel.enabled,
          pixelId: config.facebookPixel.pixelId.trim(),
          trackPageView: config.facebookPixel.trackPageView,
          trackViewContent: config.facebookPixel.trackViewContent,
          trackContact: config.facebookPixel.trackContact,
          trackLead: config.facebookPixel.trackLead,
        },
        googleTagManager: {
          enabled: config.googleTagManager.enabled,
          containerId: config.googleTagManager.containerId.trim().toUpperCase(),
          trackPageViews: config.googleTagManager.trackPageViews,
          trackRouteChanges: config.googleTagManager.trackRouteChanges,
          trackContactSubmit: config.googleTagManager.trackContactSubmit,
          trackProjectViews: config.googleTagManager.trackProjectViews,
          trackCtaClicks: config.googleTagManager.trackCtaClicks,
          trackResumeDownloads: config.googleTagManager.trackResumeDownloads,
        },
        consent: config.consent,
      });
      setConfig(res.data);
      onNotify("success", "Tracking integrations saved");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Validation error saving integrations");
    } finally {
      setSaving(false);
    }
  };

  const runTest = async (provider: "facebookPixel" | "googleTagManager" | "all") => {
    setTesting(true);
    try {
      const res = await api.post<{ config: IntegrationsAdminConfig; checks: TestDiagnostics }>(
        "/integrations/test",
        { provider }
      );
      setConfig(res.data.config);
      setDiagnostics(res.data.checks);
      onNotify("success", "Integration configuration verified");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Integration test failed");
    } finally {
      setTesting(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 animate-pulse" />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
          {INTEGRATION_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={testing}
          onClick={() => runTest("all")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FlaskConical className="w-3.5 h-3.5 text-indigo-500" />
          <span>{testing ? "Testing..." : "Test Integrations"}</span>
        </button>
      </div>

      {/* FACEBOOK PIXEL */}
      {activeTab === "pixel" && (
        <form
          onSubmit={saveChanges}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Facebook Pixel Configuration</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Only numeric Pixel IDs are stored and exposed publicly. No access tokens or secrets are accepted or exposed.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={config.facebookPixel.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    facebookPixel: { ...config.facebookPixel, enabled: e.target.checked },
                  })
                }
              />
              <span>Enable Facebook Pixel</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Facebook Pixel ID (8 to 20 digits)
            </label>
            <input
              value={config.facebookPixel.pixelId}
              onChange={(e) =>
                setConfig({
                  ...config,
                  facebookPixel: { ...config.facebookPixel, pixelId: e.target.value },
                })
              }
              placeholder="e.g. 123456789012345"
              className="w-full max-w-md px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Standard Pixel Events
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.facebookPixel.trackPageView}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      facebookPixel: { ...config.facebookPixel, trackPageView: e.target.checked },
                    })
                  }
                />
                <span>PageView (SPA Route Changes)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.facebookPixel.trackViewContent}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      facebookPixel: {
                        ...config.facebookPixel,
                        trackViewContent: e.target.checked,
                      },
                    })
                  }
                />
                <span>ViewContent (Project Detail Opens)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.facebookPixel.trackContact}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      facebookPixel: { ...config.facebookPixel, trackContact: e.target.checked },
                    })
                  }
                />
                <span>Contact (Contact Form Submission)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.facebookPixel.trackLead}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      facebookPixel: { ...config.facebookPixel, trackLead: e.target.checked },
                    })
                  }
                />
                <span>Lead (Resume PDF Downloads)</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => runTest("facebookPixel")}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
            >
              Test Pixel Config
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}

      {/* GOOGLE TAG MANAGER */}
      {activeTab === "gtm" && (
        <form
          onSubmit={saveChanges}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Google Tag Manager (GTM)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Initializes gtm.js once per session when permitted by visitor consent settings and pushes deduplicated SPA dataLayer events.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={config.googleTagManager.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    googleTagManager: { ...config.googleTagManager, enabled: e.target.checked },
                  })
                }
              />
              <span>Enable GTM</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              GTM Container ID (Format: GTM-XXXXXXX)
            </label>
            <input
              value={config.googleTagManager.containerId}
              onChange={(e) =>
                setConfig({
                  ...config,
                  googleTagManager: {
                    ...config.googleTagManager,
                    containerId: e.target.value.toUpperCase(),
                  },
                })
              }
              placeholder="GTM-XXXXXXX"
              className="w-full max-w-md px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono uppercase"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Supported dataLayer Tracking Events
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackPageViews}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackPageViews: e.target.checked,
                      },
                    })
                  }
                />
                <span>Initial Page Views</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackRouteChanges}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackRouteChanges: e.target.checked,
                      },
                    })
                  }
                />
                <span>SPA Route Changes (spa_route_change)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackContactSubmit}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackContactSubmit: e.target.checked,
                      },
                    })
                  }
                />
                <span>Contact Form Submissions (contact_submit)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackProjectViews}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackProjectViews: e.target.checked,
                      },
                    })
                  }
                />
                <span>Project Views (project_view)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackCtaClicks}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackCtaClicks: e.target.checked,
                      },
                    })
                  }
                />
                <span>Hero CTA Clicks (cta_click)</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.googleTagManager.trackResumeDownloads}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      googleTagManager: {
                        ...config.googleTagManager,
                        trackResumeDownloads: e.target.checked,
                      },
                    })
                  }
                />
                <span>Resume Downloads (resume_download)</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => runTest("googleTagManager")}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
            >
              Test GTM Config
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}

      {/* ANALYTICS STATUS */}
      {activeTab === "status" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-500" />
              <span>Integration Health &amp; Status</span>
            </h2>
            {config.updatedAt && (
              <span className="text-xs text-slate-500">
                Last updated: {new Date(config.updatedAt).toLocaleString()}
                {config.updatedBy ? ` by ${config.updatedBy}` : ""}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Facebook Pixel</span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    config.facebookPixel.enabled
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500"
                  }`}
                >
                  {config.facebookPixel.enabled ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {config.facebookPixel.enabled ? "Active" : "Disabled"}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono">
                Pixel ID: {config.facebookPixel.pixelId || "Not configured"}
              </p>
              <p className="text-xs text-slate-500">
                Verification: {config.facebookPixel.lastStatus}{" "}
                {config.facebookPixel.lastTestedAt
                  ? `(${new Date(config.facebookPixel.lastTestedAt).toLocaleString()})`
                  : ""}
              </p>
              {diagnostics?.facebookPixel?.message && (
                <p className="text-xs text-indigo-600 dark:text-sky-400">
                  {diagnostics.facebookPixel.message}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Google Tag Manager</span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    config.googleTagManager.enabled
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500"
                  }`}
                >
                  {config.googleTagManager.enabled ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {config.googleTagManager.enabled ? "Active" : "Disabled"}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono">
                Container ID: {config.googleTagManager.containerId || "Not configured"}
              </p>
              <p className="text-xs text-slate-500">
                Verification: {config.googleTagManager.lastStatus}{" "}
                {config.googleTagManager.lastTestedAt
                  ? `(${new Date(config.googleTagManager.lastTestedAt).toLocaleString()})`
                  : ""}
              </p>
              {diagnostics?.googleTagManager?.message && (
                <p className="text-xs text-indigo-600 dark:text-sky-400">
                  {diagnostics.googleTagManager.message}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            Browser runtime status: Consent requirement is{" "}
            <span className="font-semibold">
              {config.consent.requireConsent ? "ENABLED (GDPR/Privacy Opt-in)" : "DISABLED"}
            </span>
            . Scripts load dynamically at runtime only when enabled, valid, and consented.
          </div>
        </div>
      )}

      {/* TRACKING EVENTS MATRIX */}
      {activeTab === "events" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Configured Event Payloads</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All tracking events strip PII—names, emails, passwords, tokens, and message text are never sent to analytics vendors.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 pr-4">Trigger</th>
                  <th className="py-2.5 pr-4">Facebook Pixel Event</th>
                  <th className="py-2.5 pr-4">GTM dataLayer Event</th>
                  <th className="py-2.5">Payload Fields</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                <tr>
                  <td className="py-2.5 pr-4 font-medium">SPA Navigation</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.facebookPixel.trackPageView ? "PageView" : "Off"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.googleTagManager.trackRouteChanges ? "spa_route_change" : "Off"}
                  </td>
                  <td className="py-2.5 text-slate-500">page_path, page_title</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Project Inspect</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.facebookPixel.trackViewContent ? "ViewContent" : "Off"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.googleTagManager.trackProjectViews ? "project_view" : "Off"}
                  </td>
                  <td className="py-2.5 text-slate-500">project_title, project_type</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Contact Submission</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.facebookPixel.trackContact ? "Contact" : "Off"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.googleTagManager.trackContactSubmit ? "contact_submit" : "Off"}
                  </td>
                  <td className="py-2.5 text-slate-500">form_location (zero PII)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Resume Download</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.facebookPixel.trackLead ? "Lead" : "Off"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.googleTagManager.trackResumeDownloads ? "resume_download" : "Off"}
                  </td>
                  <td className="py-2.5 text-slate-500">file_name</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Hero CTA Click</td>
                  <td className="py-2.5 pr-4 font-mono">—</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {config.googleTagManager.trackCtaClicks ? "cta_click" : "Off"}
                  </td>
                  <td className="py-2.5 text-slate-500">cta_label, cta_target</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONSENT SETTINGS */}
      {activeTab === "consent" && (
        <form
          onSubmit={saveChanges}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span>Privacy &amp; Cookie Consent Settings</span>
          </h2>

          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={config.consent.requireConsent}
              onChange={(e) =>
                setConfig({
                  ...config,
                  consent: { ...config.consent, requireConsent: e.target.checked },
                })
              }
            />
            <span>Require Visitor Opt-In Before Initializing Pixel &amp; GTM</span>
          </label>

          <div>
            <label className="block text-xs font-semibold mb-1">Banner Title</label>
            <input
              value={config.consent.bannerTitle}
              onChange={(e) =>
                setConfig({
                  ...config,
                  consent: { ...config.consent, bannerTitle: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Banner Message</label>
            <textarea
              rows={3}
              value={config.consent.bannerMessage}
              onChange={(e) =>
                setConfig({
                  ...config,
                  consent: { ...config.consent, bannerMessage: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Accept Button Label</label>
              <input
                value={config.consent.acceptLabel}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    consent: { ...config.consent, acceptLabel: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Decline Button Label</label>
              <input
                value={config.consent.declineLabel}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    consent: { ...config.consent, declineLabel: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Consent Settings"}</span>
            </button>
          </div>
        </form>
      )}

      {/* INTEGRATION DOCUMENTATION */}
      {activeTab === "docs" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <span>Integration Setup Guide</span>
          </h2>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              1. Facebook Pixel Setup
            </h3>
            <p className="text-xs leading-relaxed">
              Copy your 8–20 digit Pixel ID from Meta Events Manager, paste it in the Facebook Pixel tab, enable the events you want to track, and click Save Changes. The site initializes fbevents.js once per session without duplicate PageView calls.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              2. Google Tag Manager Triggers
            </h3>
            <p className="text-xs leading-relaxed">
              Enter your Container ID (GTM-XXXXXXX). In your GTM workspace, create Custom Event triggers matching <code className="font-mono">spa_route_change</code>, <code className="font-mono">project_view</code>, <code className="font-mono">contact_submit</code>, <code className="font-mono">resume_download</code>, and <code className="font-mono">cta_click</code>.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              3. Consent &amp; Withdrawal
            </h3>
            <p className="text-xs leading-relaxed">
              When Require Visitor Opt-In is active, no tracking script loads until the visitor selects Accept Analytics. Visitors can change or withdraw consent anytime from the Privacy &amp; Cookies link in the Footer.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
