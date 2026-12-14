import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  usePortfolio,
  type NavbarConfigData,
  type NavDropdownItem,
  type NavLinkItem,
} from "@/context/PortfolioContext";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

type SubTab = "links" | "logo" | "design" | "behavior" | "theme" | "threeD" | "footer";

const SUB_TABS: Array<{ id: SubTab; label: string }> = [
  { id: "links", label: "Links & Dropdowns" },
  { id: "logo", label: "Logo" },
  { id: "design", label: "Design & Colors" },
  { id: "behavior", label: "Behavior & Responsive" },
  { id: "theme", label: "Theme Overrides" },
  { id: "threeD", label: "3D Effects" },
  { id: "footer", label: "Footer & Admin Link" },
];

export default function AdminNavbarPanel({ onNotify, onDataChanged }: Props) {
  const { settings } = usePortfolio();
  const [subTab, setSubTab] = useState<SubTab>("links");
  const [config, setConfig] = useState<NavbarConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newLink, setNewLink] = useState({
    label: "",
    href: "",
    isExternal: false,
    enabled: true,
  });
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<NavLinkItem | null>(null);
  const [childDraft, setChildDraft] = useState({
    label: "",
    href: "",
    isExternal: false,
  });

  const [footerForm, setFooterForm] = useState({
    isVisible: true,
    showAdminPortalLink: true,
    adminPortalLabel: "Admin Portal",
    adminPortalPosition: "right" as "left" | "center" | "right",
  });

  const loadNavbar = async () => {
    setLoading(true);
    try {
      const res = await api.get<NavbarConfigData>("/navbar/admin");
      setConfig(res.data);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to load navbar config");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNavbar();
  }, []);

  useEffect(() => {
    if (settings?.footer) {
      setFooterForm({
        isVisible: settings.footer.isVisible ?? true,
        showAdminPortalLink: settings.footer.showAdminPortalLink ?? true,
        adminPortalLabel: settings.footer.adminPortalLabel || "Admin Portal",
        adminPortalPosition: settings.footer.adminPortalPosition || "right",
      });
    }
  }, [settings]);

  const handleSaveNavbarSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      await api.patch("/navbar/settings", {
        logo: config.logo,
        design: config.design,
        responsive: config.responsive,
        behavior: config.behavior,
        theme: config.theme,
        threeD: config.threeD,
      });
      onNotify("success", "Navbar settings saved");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to update navbar");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !config) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      setConfig({
        ...config,
        logo: { ...config.logo, imageUrl: res.data.url },
      });
      onNotify("success", "Logo image uploaded — click Save to publish");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Logo upload failed");
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/navbar/links", newLink);
      setNewLink({ label: "", href: "", isExternal: false, enabled: true });
      onNotify("success", "Navigation link added");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to add link");
    }
  };

  const handleToggleLink = async (item: NavLinkItem) => {
    try {
      await api.patch(`/navbar/links/${item.id}`, { enabled: !item.enabled });
      onNotify("success", `${item.label} ${item.enabled ? "hidden" : "enabled"}`);
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to toggle link");
    }
  };

  const handleMoveLink = async (index: number, direction: -1 | 1) => {
    if (!config) return;
    const links = [...config.links];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= links.length) return;
    const [moved] = links.splice(index, 1);
    links.splice(targetIdx, 0, moved);
    const orderedIds = links.map((l) => l.id);
    try {
      await api.patch("/navbar/reorder", { orderedIds });
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to reorder links");
    }
  };

  const handleDeleteLink = async (id: string) => {
    try {
      await api.delete(`/navbar/links/${id}`);
      onNotify("success", "Navigation link deleted");
      if (editingLinkId === id) {
        setEditingLinkId(null);
        setEditDraft(null);
      }
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to delete link");
    }
  };

  const handleSaveEditedLink = async () => {
    if (!editDraft) return;
    try {
      await api.patch(`/navbar/links/${editDraft.id}`, {
        label: editDraft.label,
        href: editDraft.href,
        isExternal: editDraft.isExternal,
        enabled: editDraft.enabled,
        children: editDraft.children || [],
      });
      setEditingLinkId(null);
      setEditDraft(null);
      onNotify("success", "Navigation link updated");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save link");
    }
  };

  const addChildToDraft = () => {
    if (!editDraft || !childDraft.label.trim() || !childDraft.href.trim()) return;
    const newChild: NavDropdownItem = {
      id: `sub-${Date.now()}`,
      label: childDraft.label.trim(),
      href: childDraft.href.trim(),
      isExternal: childDraft.isExternal,
      enabled: true,
    };
    setEditDraft({
      ...editDraft,
      children: [...(editDraft.children || []), newChild],
    });
    setChildDraft({ label: "", href: "", isExternal: false });
  };

  const handleSaveFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/site-settings", { footer: footerForm });
      onNotify("success", "Footer & Admin Portal settings saved");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save footer settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 animate-pulse" />
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === t.id
                ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* LINKS & DROPDOWNS */}
      {subTab === "links" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddLink}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold">Add Navigation Link</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Label (e.g. Case Studies)"
                value={newLink.label}
                onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                required
                placeholder="Destination (/projects or https://...)"
                value={newLink.href}
                onChange={(e) => setNewLink({ ...newLink, href: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={newLink.isExternal}
                    onChange={(e) => setNewLink({ ...newLink, isExternal: e.target.checked })}
                  />
                  <span>External</span>
                </label>
                <button
                  type="submit"
                  className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">Navigation Menu Items</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {config.links.map((item, idx) => (
                <div key={item.id} className="py-3 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{item.label}</span>
                        {item.isExternal && <ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
                        {!item.enabled && (
                          <span className="text-xs text-amber-500 font-medium">Hidden</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 font-mono truncate">
                        {item.href}
                        {(item.children || []).length > 0
                          ? ` · ${item.children!.length} dropdown items`
                          : ""}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveLink(idx, -1)}
                        aria-label="Move up"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.links.length - 1}
                        onClick={() => handleMoveLink(idx, 1)}
                        aria-label="Move down"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleLink(item)}
                        aria-label="Toggle visibility"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700"
                      >
                        {item.enabled ? (
                          <Eye className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingLinkId === item.id) {
                            setEditingLinkId(null);
                            setEditDraft(null);
                          } else {
                            setEditingLinkId(item.id);
                            setEditDraft(structuredClone(item));
                          }
                        }}
                        className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700"
                      >
                        {editingLinkId === item.id ? "Close" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLink(item.id)}
                        aria-label="Delete link"
                        className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {editingLinkId === item.id && editDraft && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          value={editDraft.label}
                          onChange={(e) => setEditDraft({ ...editDraft, label: e.target.value })}
                          placeholder="Link label"
                          className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                        />
                        <input
                          value={editDraft.href}
                          onChange={(e) => setEditDraft({ ...editDraft, href: e.target.value })}
                          placeholder="Destination URL or route"
                          className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                        />
                        <label className="inline-flex items-center gap-2 text-xs font-medium px-2">
                          <input
                            type="checkbox"
                            checked={editDraft.isExternal}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, isExternal: e.target.checked })
                            }
                          />
                          <span>Open in new tab (external)</span>
                        </label>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Dropdown Sub-Links (Optional)
                        </p>
                        {(editDraft.children || []).map((child) => (
                          <div
                            key={child.id}
                            className="flex items-center justify-between gap-2 text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800"
                          >
                            <span>
                              {child.label} ({child.href})
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  children: (editDraft.children || []).filter(
                                    (c) => c.id !== child.id
                                  ),
                                })
                              }
                              className="text-red-500"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            placeholder="Sub-link label"
                            value={childDraft.label}
                            onChange={(e) =>
                              setChildDraft({ ...childDraft, label: e.target.value })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                          />
                          <input
                            placeholder="/route or #section"
                            value={childDraft.href}
                            onChange={(e) =>
                              setChildDraft({ ...childDraft, href: e.target.value })
                            }
                            className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                          />
                          <button
                            type="button"
                            onClick={addChildToDraft}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
                          >
                            + Add Sub-Link
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleSaveEditedLink}
                          className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
                        >
                          Save Link Changes
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LOGO SETTINGS */}
      {subTab === "logo" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">Navbar Logo Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Text</label>
              <input
                value={config.logo.text}
                onChange={(e) =>
                  setConfig({ ...config, logo: { ...config.logo, text: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Destination Link</label>
              <input
                value={config.logo.link}
                onChange={(e) =>
                  setConfig({ ...config, logo: { ...config.logo, link: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={config.logo.imageUrl}
                  onChange={(e) =>
                    setConfig({ ...config, logo: { ...config.logo, imageUrl: e.target.value } })
                  }
                  placeholder="/uploads/... or https://..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Logo Size</label>
                <select
                  value={config.logo.size}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      logo: { ...config.logo, size: e.target.value as "sm" | "md" | "lg" },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Logo Position</label>
                <select
                  value={config.logo.position}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      logo: { ...config.logo, position: e.target.value as "left" | "center" },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                </select>
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={config.logo.visible}
              onChange={(e) =>
                setConfig({ ...config, logo: { ...config.logo, visible: e.target.checked } })
              }
            />
            <span>Show Navbar Logo</span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Logo Settings"}</span>
            </button>
          </div>
        </form>
      )}

      {/* DESIGN & COLORS */}
      {subTab === "design" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">Navbar Design &amp; Spacing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Height (px)</label>
              <input
                type="number"
                min={48}
                max={112}
                value={config.design.height}
                onChange={(e) =>
                  setConfig({ ...config, design: { ...config.design, height: Number(e.target.value) } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Horizontal Padding (px)</label>
              <input
                type="number"
                min={8}
                max={64}
                value={config.design.paddingX}
                onChange={(e) =>
                  setConfig({ ...config, design: { ...config.design, paddingX: Number(e.target.value) } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Background Opacity (0 - 1)</label>
              <input
                type="number"
                step={0.05}
                min={0}
                max={1}
                value={config.design.backgroundOpacity}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, backgroundOpacity: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Blur Intensity (px)</label>
              <input
                type="number"
                min={0}
                max={32}
                value={config.design.blurIntensity}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, blurIntensity: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Font Size (px)</label>
              <input
                type="number"
                min={12}
                max={20}
                value={config.design.fontSize}
                onChange={(e) =>
                  setConfig({ ...config, design: { ...config.design, fontSize: Number(e.target.value) } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Link Spacing (px)</label>
              <input
                type="number"
                min={8}
                max={48}
                value={config.design.linkSpacing}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, linkSpacing: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Border Style</label>
              <select
                value={config.design.borderStyle}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, borderStyle: e.target.value as "none" | "solid" | "hairline" },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="hairline">Hairline</option>
                <option value="solid">Solid</option>
                <option value="none">None</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Shadow</label>
              <select
                value={config.design.shadow}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, shadow: e.target.value as "none" | "sm" | "md" | "lg" },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="none">None</option>
                <option value="sm">Subtle</option>
                <option value="md">Medium</option>
                <option value="lg">Elevated</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Border Radius (px)</label>
              <input
                type="number"
                min={0}
                max={32}
                value={config.design.borderRadius}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    design: { ...config.design, borderRadius: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Hover Color</label>
              <input
                value={config.design.hoverColor}
                onChange={(e) =>
                  setConfig({ ...config, design: { ...config.design, hoverColor: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Active Link Color</label>
              <input
                value={config.design.activeColor}
                onChange={(e) =>
                  setConfig({ ...config, design: { ...config.design, activeColor: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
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
              <span>{saving ? "Saving..." : "Save Design Settings"}</span>
            </button>
          </div>
        </form>
      )}

      {/* BEHAVIOR & RESPONSIVE */}
      {subTab === "behavior" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6"
        >
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Navbar Behavior</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.sticky}
                  onChange={(e) =>
                    setConfig({ ...config, behavior: { ...config.behavior, sticky: e.target.checked } })
                  }
                />
                <span>Sticky Navigation</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.transparentAtTop}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, transparentAtTop: e.target.checked },
                    })
                  }
                />
                <span>Transparent at Top</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.scrollBackground}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, scrollBackground: e.target.checked },
                    })
                  }
                />
                <span>Scroll-Based Background</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.activeHighlight}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, activeHighlight: e.target.checked },
                    })
                  }
                />
                <span>Active Route Highlight</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.smoothScroll}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, smoothScroll: e.target.checked },
                    })
                  }
                />
                <span>Smooth Hash Scroll</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.behavior.closeOnNavigate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, closeOnNavigate: e.target.checked },
                    })
                  }
                />
                <span>Auto-Close Mobile Menu</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Scroll Offset (px)</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={config.behavior.scrollOffset}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, scrollOffset: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Entrance Animation</label>
                <select
                  value={config.behavior.animation}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      behavior: { ...config.behavior, animation: e.target.value as "fade" | "slide" | "none" },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="fade">Fade</option>
                  <option value="slide">Slide</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold">Responsive Mobile &amp; Tablet</h2>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.responsive.mobileMenuEnabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    responsive: { ...config.responsive, mobileMenuEnabled: e.target.checked },
                  })
                }
              />
              <span>Enable Mobile Menu Button</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile Menu Style</label>
                <select
                  value={config.responsive.mobileMenuStyle}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      responsive: {
                        ...config.responsive,
                        mobileMenuStyle: e.target.value as "drawer" | "dropdown",
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="dropdown">Dropdown</option>
                  <option value="drawer">Side Drawer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile Logo Size</label>
                <select
                  value={config.responsive.mobileLogoSize}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      responsive: {
                        ...config.responsive,
                        mobileLogoSize: e.target.value as "sm" | "md" | "lg",
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tablet Nav Layout</label>
                <select
                  value={config.responsive.tabletLayout}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      responsive: {
                        ...config.responsive,
                        tabletLayout: e.target.value as "compact" | "full",
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="compact">Compact (Drawer on Tablet)</option>
                  <option value="full">Full Links at 768px+</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Behavior & Responsive"}</span>
            </button>
          </div>
        </form>
      )}

      {/* THEME OVERRIDES */}
      {subTab === "theme" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6"
        >
          <h2 className="font-display text-lg font-bold">Dark &amp; Light Navbar Themes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Dark Mode Navbar</h3>
              <input
                value={config.theme.darkBackground}
                onChange={(e) =>
                  setConfig({ ...config, theme: { ...config.theme, darkBackground: e.target.value } })
                }
                placeholder="Background (#070912)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
              <input
                value={config.theme.darkTextColor}
                onChange={(e) =>
                  setConfig({ ...config, theme: { ...config.theme, darkTextColor: e.target.value } })
                }
                placeholder="Text Color (#e2e8f0)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
              <input
                value={config.theme.darkAccentEffect}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    theme: { ...config.theme, darkAccentEffect: e.target.value },
                  })
                }
                placeholder="Accent Rim Color (#38bdf8)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Light Mode Navbar</h3>
              <input
                value={config.theme.lightBackground}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    theme: { ...config.theme, lightBackground: e.target.value },
                  })
                }
                placeholder="Background (#ffffff)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
              <input
                value={config.theme.lightTextColor}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    theme: { ...config.theme, lightTextColor: e.target.value },
                  })
                }
                placeholder="Text Color (#0f172a)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
              <input
                value={config.theme.lightAccentEffect}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    theme: { ...config.theme, lightAccentEffect: e.target.value },
                  })
                }
                placeholder="Accent Rim Color (#4f46e5)"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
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
              <span>{saving ? "Saving..." : "Save Theme Overrides"}</span>
            </button>
          </div>
        </form>
      )}

      {/* 3D NAVBAR SETTINGS */}
      {subTab === "threeD" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold">3D Navbar Backdrop Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.threeD.enabled}
                onChange={(e) =>
                  setConfig({ ...config, threeD: { ...config.threeD, enabled: e.target.checked } })
                }
              />
              <span>Enable 3D Navbar Effects</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.threeD.backgroundAnimation}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, backgroundAnimation: e.target.checked },
                  })
                }
              />
              <span>Background Motion</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.threeD.particlesVisible}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, particlesVisible: e.target.checked },
                  })
                }
              />
              <span>Show 3D Particles</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Intensity (0.1 - 2.5)</label>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={2.5}
                value={config.threeD.intensity}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, intensity: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Speed (0.1 - 2.5)</label>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={2.5}
                value={config.threeD.speed}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, speed: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">3D Opacity (0.05 - 1)</label>
              <input
                type="number"
                step={0.05}
                min={0.05}
                max={1}
                value={config.threeD.opacity}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, opacity: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Glass Blur (px)</label>
              <input
                type="number"
                min={0}
                max={32}
                value={config.threeD.blurIntensity}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, blurIntensity: Number(e.target.value) },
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
              <span>{saving ? "Saving..." : "Save 3D Navbar Settings"}</span>
            </button>
          </div>
        </form>
      )}

      {/* FOOTER & ADMIN PORTAL LINK */}
      {subTab === "footer" && (
        <form
          onSubmit={handleSaveFooter}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold">Footer &amp; Admin Portal Link</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            The public Navbar never displays an Admin link. Configure the subtle Footer access link below. Admin routes remain protected regardless of footer visibility.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={footerForm.isVisible}
                onChange={(e) => setFooterForm({ ...footerForm, isVisible: e.target.checked })}
              />
              <span>Show Site Footer</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={footerForm.showAdminPortalLink}
                onChange={(e) =>
                  setFooterForm({ ...footerForm, showAdminPortalLink: e.target.checked })
                }
              />
              <span>Show Admin Portal Link in Footer</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Link Label</label>
              <input
                required
                value={footerForm.adminPortalLabel}
                onChange={(e) =>
                  setFooterForm({ ...footerForm, adminPortalLabel: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Footer Link Position</label>
              <select
                value={footerForm.adminPortalPosition}
                onChange={(e) =>
                  setFooterForm({
                    ...footerForm,
                    adminPortalPosition: e.target.value as "left" | "center" | "right",
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="left">Bottom Left</option>
                <option value="center">Bottom Center</option>
                <option value="right">Bottom Right</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Footer Settings"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
