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
import { NAV_ICON_OPTIONS, resolveNavIcon } from "@/lib/navIcons";
import {
  usePortfolio,
  type MobileNavItem,
  type NavbarConfigData,
  type NavDropdownItem,
  type NavLinkItem,
  type NavigationConfigData,
} from "@/context/PortfolioContext";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

type SubTab =
  | "links"
  | "mobileBottom"
  | "breakpoints"
  | "logo"
  | "design"
  | "behavior"
  | "theme"
  | "threeD"
  | "footer";

const SUB_TABS: Array<{ id: SubTab; label: string }> = [
  { id: "links", label: "Desktop Links" },
  { id: "mobileBottom", label: "Mobile Bottom Nav" },
  { id: "breakpoints", label: "Breakpoints & Tablet" },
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
  const [navConfig, setNavConfig] = useState<NavigationConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newLink, setNewLink] = useState({
    label: "",
    href: "",
    icon: "Compass",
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

  const [newMobileItem, setNewMobileItem] = useState({
    label: "",
    href: "",
    icon: "Compass",
    isExternal: false,
    enabled: true,
  });
  const [editingMobileId, setEditingMobileId] = useState<string | null>(null);
  const [mobileEditDraft, setMobileEditDraft] = useState<MobileNavItem | null>(null);

  const [footerForm, setFooterForm] = useState({
    isVisible: true,
    showAdminPortalLink: true,
    adminPortalLabel: "Admin Portal",
    adminPortalPosition: "right" as "left" | "center" | "right",
  });

  const loadNavbar = async () => {
    setLoading(true);
    try {
      const [navRes, fullNavRes] = await Promise.all([
        api.get<NavbarConfigData>("/navbar/admin"),
        api.get<NavigationConfigData>("/navigation/admin").catch(() => ({ data: null })),
      ]);
      setConfig(navRes.data);
      if (fullNavRes.data) {
        setNavConfig(fullNavRes.data);
      }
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
        enabled: config.enabled ?? true,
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

  const handleSaveNavigationSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!navConfig || !config) return;
    setSaving(true);
    try {
      await api.patch("/navigation/settings", {
        desktop: { enabled: config.enabled ?? true },
        mobileBottom: {
          enabled: navConfig.mobileBottom.enabled,
          maxItems: navConfig.mobileBottom.maxItems,
          activeItemOverride: navConfig.mobileBottom.activeItemOverride,
          backgroundColor: navConfig.mobileBottom.backgroundColor,
          lightBackgroundColor: navConfig.mobileBottom.lightBackgroundColor,
          transparency: navConfig.mobileBottom.transparency,
          blurIntensity: navConfig.mobileBottom.blurIntensity,
          borderColor: navConfig.mobileBottom.borderColor,
          borderGlow: navConfig.mobileBottom.borderGlow,
          activeColor: navConfig.mobileBottom.activeColor,
          animation: navConfig.mobileBottom.animation,
          iconSize: navConfig.mobileBottom.iconSize,
          showLabels: navConfig.mobileBottom.showLabels,
          height: navConfig.mobileBottom.height,
          bottomSpacing: navConfig.mobileBottom.bottomSpacing,
          safeAreaEnabled: navConfig.mobileBottom.safeAreaEnabled,
        },
        breakpoints: navConfig.breakpoints,
      });
      onNotify("success", "Mobile & breakpoint navigation settings saved");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save navigation settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAddMobileItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/navigation/mobile-items", newMobileItem);
      setNewMobileItem({
        label: "",
        href: "",
        icon: "Compass",
        isExternal: false,
        enabled: true,
      });
      onNotify("success", "Mobile bottom nav item added");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to add mobile nav item");
    }
  };

  const handleToggleMobileItem = async (item: MobileNavItem) => {
    try {
      await api.patch(`/navigation/mobile-items/${item.id}`, { enabled: !item.enabled });
      onNotify("success", `${item.label} ${item.enabled ? "hidden" : "enabled"}`);
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to update item");
    }
  };

  const handleMoveMobileItem = async (index: number, direction: -1 | 1) => {
    if (!navConfig) return;
    const list = [...navConfig.mobileBottom.items];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);
    try {
      await api.patch("/navigation/mobile-items/reorder", {
        orderedIds: list.map((i) => i.id),
      });
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to reorder items");
    }
  };

  const handleSaveMobileEdit = async () => {
    if (!mobileEditDraft) return;
    try {
      await api.patch(`/navigation/mobile-items/${mobileEditDraft.id}`, {
        label: mobileEditDraft.label,
        href: mobileEditDraft.href,
        icon: mobileEditDraft.icon,
        isExternal: mobileEditDraft.isExternal,
        enabled: mobileEditDraft.enabled,
      });
      setEditingMobileId(null);
      setMobileEditDraft(null);
      onNotify("success", "Mobile nav item updated");
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save mobile nav item");
    }
  };

  const handleDeleteMobileItem = async (id: string) => {
    try {
      await api.delete(`/navigation/mobile-items/${id}`);
      onNotify("success", "Mobile nav item deleted");
      if (editingMobileId === id) {
        setEditingMobileId(null);
        setMobileEditDraft(null);
      }
      await loadNavbar();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to delete mobile nav item");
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
      setNewLink({ label: "", href: "", icon: "Compass", isExternal: false, enabled: true });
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
        icon: editDraft.icon || "Compass",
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
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Add Desktop Navigation Link</h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={config.enabled !== false}
                  onChange={async (e) => {
                    const nextEnabled = e.target.checked;
                    setConfig({ ...config, enabled: nextEnabled });
                    try {
                      await api.patch("/navbar/settings", { enabled: nextEnabled });
                      onNotify("success", `Desktop navbar ${nextEnabled ? "enabled" : "disabled"}`);
                      await onDataChanged();
                    } catch (err) {
                      onNotify("error", err instanceof Error ? err.message : "Toggle failed");
                    }
                  }}
                />
                <span>Desktop Top Navbar Enabled</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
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
              <select
                value={newLink.icon}
                onChange={(e) => setNewLink({ ...newLink, icon: e.target.value })}
                aria-label="Link icon"
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                {NAV_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Icon: {opt.label}
                  </option>
                ))}
              </select>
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
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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
                        <select
                          value={editDraft.icon || "Compass"}
                          onChange={(e) => setEditDraft({ ...editDraft, icon: e.target.value })}
                          className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                        >
                          {NAV_ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              Icon: {opt.label}
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex items-center gap-2 text-xs font-medium px-2">
                          <input
                            type="checkbox"
                            checked={editDraft.isExternal}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, isExternal: e.target.checked })
                            }
                          />
                          <span>Open in new tab</span>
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

      {/* MOBILE BOTTOM NAVIGATION */}
      {subTab === "mobileBottom" && navConfig && (
        <div className="space-y-6">
          {/* Add Mobile Bottom Nav Item */}
          <form
            onSubmit={handleAddMobileItem}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">Mobile Floating Bottom Navigation</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Replaces mobile top menus with a sleek floating pill bottom bar above the device safe area.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={navConfig.mobileBottom.enabled}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: { ...navConfig.mobileBottom, enabled: e.target.checked },
                    })
                  }
                />
                <span>Mobile Bottom Nav Enabled</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                required
                placeholder="Label (e.g. Home)"
                value={newMobileItem.label}
                onChange={(e) => setNewMobileItem({ ...newMobileItem, label: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                required
                placeholder="/skills, #about, or /projects"
                value={newMobileItem.href}
                onChange={(e) => setNewMobileItem({ ...newMobileItem, href: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <select
                value={newMobileItem.icon}
                onChange={(e) => setNewMobileItem({ ...newMobileItem, icon: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                {NAV_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Icon: {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
          </form>

          {/* Manage & Reorder Mobile Items */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold">Mobile Bottom Nav Items</h3>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {navConfig.mobileBottom.items.map((item, idx) => {
                const IconComp = resolveNavIcon(item.icon, item.href);
                return (
                  <div key={item.id} className="py-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                          <IconComp className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{item.label}</span>
                            {!item.enabled && (
                              <span className="text-xs text-amber-500 font-medium">Hidden</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono truncate">
                            {item.href} · {item.icon}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveMobileItem(idx, -1)}
                          aria-label="Move up"
                          className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === navConfig.mobileBottom.items.length - 1}
                          onClick={() => handleMoveMobileItem(idx, 1)}
                          aria-label="Move down"
                          className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleMobileItem(item)}
                          aria-label="Toggle item"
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
                            if (editingMobileId === item.id) {
                              setEditingMobileId(null);
                              setMobileEditDraft(null);
                            } else {
                              setEditingMobileId(item.id);
                              setMobileEditDraft({ ...item });
                            }
                          }}
                          className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700"
                        >
                          {editingMobileId === item.id ? "Close" : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMobileItem(item.id)}
                          aria-label="Delete item"
                          className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {editingMobileId === item.id && mobileEditDraft && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <input
                            value={mobileEditDraft.label}
                            onChange={(e) =>
                              setMobileEditDraft({ ...mobileEditDraft, label: e.target.value })
                            }
                            placeholder="Label"
                            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                          />
                          <input
                            value={mobileEditDraft.href}
                            onChange={(e) =>
                              setMobileEditDraft({ ...mobileEditDraft, href: e.target.value })
                            }
                            placeholder="Route or #section"
                            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                          />
                          <select
                            value={mobileEditDraft.icon}
                            onChange={(e) =>
                              setMobileEditDraft({ ...mobileEditDraft, icon: e.target.value })
                            }
                            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                          >
                            {NAV_ICON_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={handleSaveMobileEdit}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
                          >
                            Save Item
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Bottom Nav Styling & Glassmorphism Form */}
          <form
            onSubmit={handleSaveNavigationSettings}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-5"
          >
            <h3 className="font-display text-base font-bold">
              Bottom Nav Glassmorphism, Sizing &amp; Animations
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={navConfig.mobileBottom.showLabels}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        showLabels: e.target.checked,
                      },
                    })
                  }
                />
                <span>Show Text Labels</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={navConfig.mobileBottom.borderGlow}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        borderGlow: e.target.checked,
                      },
                    })
                  }
                />
                <span>Indigo / Purple Border Glow</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={navConfig.mobileBottom.safeAreaEnabled}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        safeAreaEnabled: e.target.checked,
                      },
                    })
                  }
                />
                <span>Safe-Area Bottom Offset</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Max Displayed Items (2 - 6)</label>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={navConfig.mobileBottom.maxItems}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        maxItems: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Height (px: 50 - 80)</label>
                <input
                  type="number"
                  min={50}
                  max={80}
                  value={navConfig.mobileBottom.height}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        height: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Bottom Spacing (px: 0 - 32)</label>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={navConfig.mobileBottom.bottomSpacing}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        bottomSpacing: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Transparency (0.2 - 1.0)</label>
                <input
                  type="number"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={navConfig.mobileBottom.transparency}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        transparency: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Glass Blur (px: 0 - 32)</label>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={navConfig.mobileBottom.blurIntensity}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        blurIntensity: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Icon Size</label>
                <select
                  value={navConfig.mobileBottom.iconSize}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        iconSize: e.target.value as "sm" | "md" | "lg",
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="sm">Compact (16px)</option>
                  <option value="md">Balanced (18px)</option>
                  <option value="lg">Large (22px)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Motion Style</label>
                <select
                  value={navConfig.mobileBottom.animation}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        animation: e.target.value as "spring" | "slide" | "glow" | "none",
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="spring">Spring Physics</option>
                  <option value="slide">Smooth Slide</option>
                  <option value="glow">Active Halo Glow</option>
                  <option value="none">Reduced / None</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Dark Mode Background</label>
                <input
                  value={navConfig.mobileBottom.backgroundColor}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        backgroundColor: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Light Mode Background</label>
                <input
                  value={navConfig.mobileBottom.lightBackgroundColor}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        lightBackgroundColor: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Border Color</label>
                <input
                  value={navConfig.mobileBottom.borderColor}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        borderColor: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Active Highlight Color</label>
                <input
                  value={navConfig.mobileBottom.activeColor}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        activeColor: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Active Item Override (Optional)
                </label>
                <input
                  placeholder="Leave blank for auto detection"
                  value={navConfig.mobileBottom.activeItemOverride}
                  onChange={(e) =>
                    setNavConfig({
                      ...navConfig,
                      mobileBottom: {
                        ...navConfig.mobileBottom,
                        activeItemOverride: e.target.value,
                      },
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
                <span>{saving ? "Saving..." : "Save Bottom Nav Settings"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BREAKPOINTS & TABLET SWITCHING */}
      {subTab === "breakpoints" && navConfig && (
        <form
          onSubmit={handleSaveNavigationSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold">
              Dynamic Responsive Breakpoints &amp; Navigation Switching
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control exact viewport widths where Desktop Top Navigation switches to Mobile Bottom Navigation or Tablet layouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.enabled !== false}
                onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              />
              <span>Enable Desktop Top Navigation Bar</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={navConfig.mobileBottom.enabled}
                onChange={(e) =>
                  setNavConfig({
                    ...navConfig,
                    mobileBottom: { ...navConfig.mobileBottom, enabled: e.target.checked },
                  })
                }
              />
              <span>Enable Mobile Bottom Navigation Bar</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Mobile Max Width Breakpoint (px)
              </label>
              <input
                type="number"
                min={420}
                max={1023}
                value={navConfig.breakpoints.mobileMaxWidth}
                onChange={(e) =>
                  setNavConfig({
                    ...navConfig,
                    breakpoints: {
                      ...navConfig.breakpoints,
                      mobileMaxWidth: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Desktop Min Width Breakpoint (px)
              </label>
              <input
                type="number"
                min={768}
                max={1440}
                value={navConfig.breakpoints.desktopMinWidth}
                onChange={(e) =>
                  setNavConfig({
                    ...navConfig,
                    breakpoints: {
                      ...navConfig.breakpoints,
                      desktopMinWidth: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Tablet Navigation Mode</label>
              <select
                value={navConfig.breakpoints.tabletBehavior}
                onChange={(e) =>
                  setNavConfig({
                    ...navConfig,
                    breakpoints: {
                      ...navConfig.breakpoints,
                      tabletBehavior: e.target.value as
                        | "top-compact"
                        | "top-full"
                        | "bottom-nav",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="top-compact">Compact Top Bar + Slide Menu</option>
                <option value="top-full">Full Horizontal Desktop Links</option>
                <option value="bottom-nav">Floating Bottom Navigation Bar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Bottom Nav Visibility Rule</label>
              <select
                value={navConfig.breakpoints.bottomNavVisibility}
                onChange={(e) =>
                  setNavConfig({
                    ...navConfig,
                    breakpoints: {
                      ...navConfig.breakpoints,
                      bottomNavVisibility: e.target.value as
                        | "mobile-only"
                        | "mobile-and-tablet"
                        | "hidden",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="mobile-only">Mobile Viewports Only</option>
                <option value="mobile-and-tablet">Mobile &amp; Tablet Viewports</option>
                <option value="hidden">Hidden Everywhere (Fallback to Hamburger)</option>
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
              <span>{saving ? "Saving..." : "Save Breakpoint Rules"}</span>
            </button>
          </div>
        </form>
      )}

      {/* LOGO SETTINGS */}
      {subTab === "logo" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold">Jahid 3D Brand Logo Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Logo Text</label>
              <input
                value={config.logo.text}
                onChange={(e) =>
                  setConfig({ ...config, logo: { ...config.logo, text: e.target.value } })
                }
                placeholder="JAHID"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Secondary Logo Text (optional)
              </label>
              <input
                value={config.logo.secondaryText ?? ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    logo: { ...config.logo, secondaryText: e.target.value },
                  })
                }
                placeholder="HOSSAIN"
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
                <option value="md">Medium (Recommended)</option>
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
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Typography</label>
              <select
                value={config.logo.typography || "outfit"}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    logo: {
                      ...config.logo,
                      typography: e.target.value as "outfit" | "display" | "editorial" | "mono",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="outfit">Architectural Geometric (Outfit)</option>
                <option value="display">Modern Sans (Plus Jakarta)</option>
                <option value="editorial">Futuristic Wide Tracking</option>
                <option value="mono">Technical Monospace</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.logo.visible}
                onChange={(e) =>
                  setConfig({ ...config, logo: { ...config.logo, visible: e.target.checked } })
                }
              />
              <span>Show Navbar Logo</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.logo.enable3D !== false}
                onChange={(e) =>
                  setConfig({ ...config, logo: { ...config.logo, enable3D: e.target.checked } })
                }
              />
              <span>Enable 3D Logo Depth &amp; Tilt</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.logo.enableAnimation !== false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    logo: { ...config.logo, enableAnimation: e.target.checked },
                  })
                }
              />
              <span>Enable Subtle Floating &amp; Sheen</span>
            </label>
          </div>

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

          <label className="inline-flex items-center gap-2 text-sm pt-1">
            <input
              type="checkbox"
              checked={config.design.floating !== false}
              onChange={(e) =>
                setConfig({ ...config, design: { ...config.design, floating: e.target.checked } })
              }
            />
            <span>Floating Glass Container Mode (Detached rounded bar)</span>
          </label>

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

      {/* 3D NAVBAR & ANIMATION SETTINGS */}
      {subTab === "threeD" && (
        <form
          onSubmit={handleSaveNavbarSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold">3D Navbar &amp; Animation Controls</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.threeD.enabled}
                onChange={(e) =>
                  setConfig({ ...config, threeD: { ...config.threeD, enabled: e.target.checked } })
                }
              />
              <span>Enable 3D Effects</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={config.threeD.floatingContainer !== false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: { ...config.threeD, floatingContainer: e.target.checked },
                  })
                }
              />
              <span>Floating Navbar Motion</span>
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
              <span>Background 3D Motion</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Link Hover Effect</label>
              <select
                value={config.threeD.hoverEffects || "tilt"}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: {
                      ...config.threeD,
                      hoverEffects: e.target.value as "tilt" | "glow" | "magnetic" | "none",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="tilt">3D Perspective Tilt + Glow</option>
                <option value="magnetic">Magnetic Hover Lift</option>
                <option value="glow">Soft Luminous Glow</option>
                <option value="none">Minimal (Color Only)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Active Indicator Style</label>
              <select
                value={config.threeD.activeIndicator || "underline"}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    threeD: {
                      ...config.threeD,
                      activeIndicator: e.target.value as "underline" | "pill3d" | "glow",
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="underline">Sliding Gradient Underline</option>
                <option value="pill3d">Elevated Glass 3D Plate</option>
                <option value="glow">Soft Ambient Under-Glow</option>
              </select>
            </div>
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
