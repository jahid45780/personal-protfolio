import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  History,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  usePortfolio,
  type SectionVisibilityConfig,
  type SiteSettingsData,
  type StrategyHighlightItem,
} from "@/context/PortfolioContext";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

interface AdminSettingsResponse {
  published: SiteSettingsData;
  hasDraft: boolean;
  draft: SiteSettingsData | null;
  snapshots: Array<{
    id: string;
    label: string;
    savedAt: string;
    savedBy?: string;
  }>;
}

const SECTION_LABELS: Array<{ key: keyof NonNullable<SiteSettingsData["sections"]>; label: string }> = [
  { key: "hero", label: "Hero Banner & 3D Viewport" },
  { key: "about", label: "About Me & Dual Pillars" },
  { key: "strategyHighlights", label: "Technology Meets Business Strategy" },
  { key: "featuredProjects", label: "Featured Projects Showcase" },
  { key: "services", label: "Engineering & Strategy Services" },
  { key: "testimonials", label: "Client & Team Testimonials" },
  { key: "latestBlog", label: "Latest Articles" },
];

export default function AdminStrategyAndSectionsPanel({ onNotify, onDataChanged }: Props) {
  const { setPreviewDraftMode } = usePortfolio();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [hasDraft, setHasDraft] = useState(false);
  const [snapshots, setSnapshots] = useState<AdminSettingsResponse["snapshots"]>([]);
  const [strategy, setStrategy] = useState<NonNullable<SiteSettingsData["strategyHighlights"]>>({
    enabled: true,
    kicker: "Strategic Value",
    heading: "Technology Meets Business Strategy",
    subtitle: "",
    items: [],
  });
  const [contact, setContact] = useState<NonNullable<SiteSettingsData["contact"]>>({
    kicker: "Start a Conversation",
    heading: "Have a Business Idea or a Project in Mind?",
    description: "",
    ctaText: "Let's Build Something Valuable Together.",
    submitLabel: "Send Message",
  });
  const [sections, setSections] = useState<NonNullable<SiteSettingsData["sections"]>>({});
  const [spacing, setSpacing] = useState<NonNullable<SiteSettingsData["spacing"]>>({
    desktopPaddingY: 72,
    tabletPaddingY: 56,
    mobilePaddingY: 40,
    sectionTopPadding: 72,
    sectionBottomPadding: 72,
  });
  const [saving, setSaving] = useState(false);

  const loadAdminSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get<AdminSettingsResponse>("/site-settings/admin");
      const source = res.data.hasDraft && res.data.draft ? res.data.draft : res.data.published;
      setHasDraft(res.data.hasDraft);
      setSnapshots(res.data.snapshots || []);
      if (source.strategyHighlights) {
        setStrategy({
          ...source.strategyHighlights,
          items: [...(source.strategyHighlights.items || [])].sort(
            (a, b) => (a.order ?? 0) - (b.order ?? 0)
          ),
        });
      }
      if (source.contact) {
        setContact({ ...source.contact });
      }
      if (source.sections) {
        setSections({ ...source.sections });
      }
      if (source.spacing) {
        setSpacing({ ...source.spacing });
      }
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to load CMS settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminSettings();
  }, []);

  const buildPayload = () => ({
    strategyHighlights: {
      ...strategy,
      items: strategy.items.map((item, idx) => ({ ...item, order: idx + 1 })),
    },
    contact,
    sections,
    spacing,
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const res = await api.put<AdminSettingsResponse>("/site-settings/draft", buildPayload());
      setHasDraft(res.data.hasDraft);
      setSnapshots(res.data.snapshots || []);
      onNotify("success", "Draft saved (not yet live)");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save draft");
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewDraft = async () => {
    await handleSaveDraft();
    setPreviewDraftMode(true);
    navigate("/");
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      const res = await api.post<AdminSettingsResponse>("/site-settings/publish", {
        ...buildPayload(),
        snapshotLabel: "Strategy, Contact & Section Layout Update",
      });
      setHasDraft(false);
      setSnapshots(res.data.snapshots || []);
      await onDataChanged();
      onNotify("success", "Published live to portfolio");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Publish failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardDraft = async () => {
    setSaving(true);
    try {
      await api.post("/site-settings/discard-draft");
      await loadAdminSettings();
      onNotify("success", "Draft discarded");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Discard failed");
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreSnapshot = async (snapshotId: string) => {
    setSaving(true);
    try {
      await api.post(`/site-settings/restore/${snapshotId}`);
      await loadAdminSettings();
      await onDataChanged();
      onNotify("success", "Restored previous snapshot live");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Restore failed");
    } finally {
      setSaving(false);
    }
  };

  const addHighlight = () => {
    const newItem: StrategyHighlightItem = {
      id: `sh-${Date.now()}`,
      title: "New Strategic Capability",
      description: "Describe how this bridges engineering and business value.",
      outcome: "Business Value",
      icon: "Lightbulb",
      enabled: true,
      order: strategy.items.length + 1,
    };
    setStrategy((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateHighlight = (index: number, patch: Partial<StrategyHighlightItem>) => {
    setStrategy((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], ...patch };
      return { ...prev, items: next };
    });
  };

  const moveHighlight = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= strategy.items.length) return;
    setStrategy((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, items: next };
    });
  };

  const removeHighlight = (index: number) => {
    setStrategy((prev) => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index),
    }));
  };

  const updateSectionFlag = (
    key: keyof NonNullable<SiteSettingsData["sections"]>,
    field: keyof SectionVisibilityConfig,
    value: boolean
  ) => {
    setSections((prev) => ({
      ...prev,
      [key]: {
        visible: true,
        showOnDesktop: true,
        showOnMobile: true,
        ...(prev[key] || {}),
        [field]: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 animate-pulse" />
    );
  }

  return (
    <div className="space-y-8">
      {/* Draft / Preview / Publish Workflow Bar */}
      <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>CMS Publishing Workflow</span>
            {hasDraft ? (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                (Unsaved Live Draft Active)
              </span>
            ) : (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                (Synced with Live Site)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Save a draft to preview changes privately, or publish directly with automatic rollback snapshots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasDraft && (
            <button
              type="button"
              disabled={saving}
              onClick={handleDiscardDraft}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="w-3.5 h-3.5" />
              <span>Discard Draft</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-slate-800"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePreviewDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{saving ? "Publishing..." : "Publish Live"}</span>
          </button>
        </div>
      </div>

      {/* Section Visibility Controller */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">
            Homepage Section Visibility (Desktop &amp; Mobile)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enable, disable, or customize visibility per viewport size across your home page.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3 text-center">Enabled</th>
                <th className="py-2.5 px-3 text-center">Desktop</th>
                <th className="py-2.5 px-3 text-center">Mobile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SECTION_LABELS.map(({ key, label }) => {
                const cfg = sections[key] || {
                  visible: true,
                  showOnDesktop: true,
                  showOnMobile: true,
                };
                return (
                  <tr key={key}>
                    <td className="py-2.5 px-3 font-medium">{label}</td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={cfg.visible !== false}
                        onChange={(e) => updateSectionFlag(key, "visible", e.target.checked)}
                      />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={cfg.showOnDesktop !== false}
                        onChange={(e) =>
                          updateSectionFlag(key, "showOnDesktop", e.target.checked)
                        }
                      />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={cfg.showOnMobile !== false}
                        onChange={(e) =>
                          updateSectionFlag(key, "showOnMobile", e.target.checked)
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Responsive Section Spacing Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">
              Responsive Section Spacing System
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust section vertical padding across Desktop (64–88px), Tablet (48–64px), and Mobile (36–48px) viewports.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSpacing({
                desktopPaddingY: 72,
                tabletPaddingY: 56,
                mobilePaddingY: 40,
                sectionTopPadding: 72,
                sectionBottomPadding: 72,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Recommended Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Section Top Padding (px)</label>
            <input
              type="number"
              min={20}
              max={160}
              value={spacing.sectionTopPadding}
              onChange={(e) =>
                setSpacing({ ...spacing, sectionTopPadding: Number(e.target.value) || 72 })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Section Bottom Padding (px)</label>
            <input
              type="number"
              min={20}
              max={160}
              value={spacing.sectionBottomPadding}
              onChange={(e) =>
                setSpacing({ ...spacing, sectionBottomPadding: Number(e.target.value) || 72 })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Desktop Spacing (px)</label>
            <input
              type="number"
              min={24}
              max={160}
              value={spacing.desktopPaddingY}
              onChange={(e) =>
                setSpacing({ ...spacing, desktopPaddingY: Number(e.target.value) || 72 })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tablet Spacing (px)</label>
            <input
              type="number"
              min={20}
              max={140}
              value={spacing.tabletPaddingY}
              onChange={(e) =>
                setSpacing({ ...spacing, tabletPaddingY: Number(e.target.value) || 56 })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile Spacing (px)</label>
            <input
              type="number"
              min={16}
              max={120}
              value={spacing.mobilePaddingY}
              onChange={(e) =>
                setSpacing({ ...spacing, mobilePaddingY: Number(e.target.value) || 40 })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* Technology Meets Business Strategy Editor */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">
              Business Development Highlights (&ldquo;Technology Meets Business Strategy&rdquo;)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage strategic positioning cards, outcomes, order, and visibility.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={strategy.enabled !== false}
                onChange={(e) => setStrategy({ ...strategy, enabled: e.target.checked })}
              />
              <span>Section Enabled</span>
            </label>
            <button
              type="button"
              onClick={addHighlight}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Highlight</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Kicker</label>
            <input
              value={strategy.kicker}
              onChange={(e) => setStrategy({ ...strategy, kicker: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Heading</label>
            <input
              value={strategy.heading}
              onChange={(e) => setStrategy({ ...strategy, heading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Section Subtitle</label>
          <textarea
            rows={2}
            value={strategy.subtitle}
            onChange={(e) => setStrategy({ ...strategy, subtitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="space-y-3">
          {strategy.items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-600 dark:text-sky-400">
                  Highlight #{idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={item.enabled !== false}
                      onChange={(e) => updateHighlight(idx, { enabled: e.target.checked })}
                    />
                    <span>Enabled</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => moveHighlight(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label="Move highlight up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveHighlight(idx, 1)}
                    disabled={idx === strategy.items.length - 1}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label="Move highlight down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHighlight(idx)}
                    className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                    aria-label="Delete highlight"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={item.title}
                  onChange={(e) => updateHighlight(idx, { title: e.target.value })}
                  placeholder="Title"
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  value={item.outcome || ""}
                  onChange={(e) => updateHighlight(idx, { outcome: e.target.value })}
                  placeholder="Outcome Tag"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={item.icon || "Lightbulb"}
                  onChange={(e) => updateHighlight(idx, { icon: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="Lightbulb">Lightbulb</option>
                  <option value="MessageSquare">MessageSquare</option>
                  <option value="Layers">Layers</option>
                  <option value="Workflow">Workflow</option>
                  <option value="TrendingUp">TrendingUp</option>
                  <option value="Handshake">Handshake</option>
                  <option value="Target">Target</option>
                  <option value="Briefcase">Briefcase</option>
                </select>
                <input
                  value={item.description}
                  onChange={(e) => updateHighlight(idx, { description: e.target.value })}
                  placeholder="Description"
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Section CMS */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Contact Page Messaging CMS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Kicker</label>
            <input
              value={contact.kicker}
              onChange={(e) => setContact({ ...contact, kicker: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Submit Button Label</label>
            <input
              value={contact.submitLabel}
              onChange={(e) => setContact({ ...contact, submitLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Contact Headline</label>
          <input
            value={contact.heading}
            onChange={(e) => setContact({ ...contact, heading: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Supporting Description</label>
          <textarea
            rows={2}
            value={contact.description}
            onChange={(e) => setContact({ ...contact, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Call-to-Action Line</label>
          <input
            value={contact.ctaText}
            onChange={(e) => setContact({ ...contact, ctaText: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
      </div>

      {/* Snapshot History & Restore */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
          <h2 className="font-display text-lg font-bold">
            Saved Version Snapshots ({snapshots.length})
          </h2>
        </div>

        {snapshots.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Snapshots are created automatically whenever you publish or save live CMS updates.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {snapshots.map((snap) => (
              <div
                key={snap.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {snap.label}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(snap.savedAt).toLocaleString()}
                    {snap.savedBy ? ` · by ${snap.savedBy}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleRestoreSnapshot(snap.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
