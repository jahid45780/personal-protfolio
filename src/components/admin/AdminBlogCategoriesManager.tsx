import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type { BlogCategoryItem } from "@/context/PortfolioContext";

interface AdminBlogCategoriesManagerProps {
  categories: BlogCategoryItem[];
  onReload: () => Promise<void>;
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

const PRESET_COLORS = [
  "#6366f1",
  "#3b82f6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#ec4899",
  "#8b5cf6",
];

export default function AdminBlogCategoriesManager({
  categories,
  onReload,
  onNotify,
  onDataChanged,
}: AdminBlogCategoriesManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogCategoryItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    color: "#6366f1",
    enabled: true,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      color: "#6366f1",
      enabled: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: BlogCategoryItem) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      color: cat.color || "#6366f1",
      enabled: cat.enabled,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      onNotify("success", "Category image uploaded");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      color: form.color.trim() || "#6366f1",
      enabled: form.enabled,
    };

    try {
      if (editing) {
        await api.patch(`/blog-categories/${editing._id}`, payload);
        onNotify("success", "Category updated");
      } else {
        await api.post("/blog-categories", payload);
        onNotify("success", "Category created");
      }
      setModalOpen(false);
      await onReload();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save category");
    }
  };

  const toggleEnabled = async (cat: BlogCategoryItem) => {
    try {
      await api.patch(`/blog-categories/${cat._id}`, { enabled: !cat.enabled });
      onNotify("success", `${cat.name} ${cat.enabled ? "disabled" : "enabled"}`);
      await onReload();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  const moveCategory = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    try {
      await api.patch("/blog-categories/reorder", {
        orderedIds: next.map((c) => c._id),
      });
      await onReload();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Reorder failed");
    }
  };

  const deleteCategory = async (cat: BlogCategoryItem) => {
    try {
      await api.delete(`/blog-categories/${cat._id}`);
      onNotify("success", `Deleted category "${cat.name}"`);
      await onReload();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold">
            Blog Categories ({categories.length})
          </h3>
          <p className="text-xs text-slate-500">
            Create, reorder, customize colors/thumbnails, or enable/disable public blog categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {categories.map((cat, idx) => (
          <div
            key={cat._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-lg shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: cat.color || "#6366f1" }}
                >
                  {cat.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm truncate">{cat.name}</span>
                  {!cat.enabled && (
                    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {cat.description || `/${cat.slug}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveCategory(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveCategory(idx, 1)}
                disabled={idx === categories.length - 1}
                title="Move down"
                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleEnabled(cat)}
                title={cat.enabled ? "Disable category" : "Enable category"}
                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {cat.enabled ? (
                  <Eye className="w-4 h-4 text-emerald-500" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openEdit(cat)}
                title="Edit category"
                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteCategory(cat)}
                title="Delete category"
                className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-display text-lg font-bold">
                {editing ? "Edit Category" : "Create Category"}
              </h4>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Category Name</label>
                <input
                  required
                  placeholder="e.g. Travel & Tour"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Slug (optional — auto-generated if empty)
                </label>
                <input
                  placeholder="travel-and-tour"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short description for this category"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Accent Color</label>
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setForm({ ...form, color: hex })}
                      className={`w-6 h-6 rounded-full border-2 ${
                        form.color.toLowerCase() === hex
                          ? "border-slate-900 dark:border-white scale-110"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-24 px-2 py-1 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Category Image (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    placeholder="Image URL or upload"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <span>Visible on public blog category bar</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  {editing ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
