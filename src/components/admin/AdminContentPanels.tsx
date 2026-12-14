import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, EyeOff, X, ArrowUp, ArrowDown } from "lucide-react";
import { api } from "@/lib/api";
import type {
  EducationItem,
  ExperienceItem,
  ServiceItem,
  SkillItem,
  TestimonialItem,
} from "@/context/PortfolioContext";

interface PanelProps {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

/* ==================== SKILLS PANEL ==================== */
export function AdminSkillsPanel({ onNotify, onDataChanged }: PanelProps) {
  const [items, setItems] = useState<SkillItem[]>([]);
  const [groupFilter, setGroupFilter] = useState<"all" | "technical" | "business">("all");
  const [editing, setEditing] = useState<SkillItem | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "Frontend Development",
    group: "technical" as "technical" | "business",
    description: "",
    level: 85,
    icon: "Code2",
    color: "text-blue-400",
    order: 0,
    published: true,
  });

  const load = async () => {
    const res = await api.get<SkillItem[]>("/skills/admin/all?limit=100");
    setItems(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: "",
      category: groupFilter === "business" ? "Business Growth & Strategy" : "Frontend Development",
      group: groupFilter === "business" ? "business" : "technical",
      description: "",
      level: 85,
      icon: groupFilter === "business" ? "TrendingUp" : "Code2",
      color: groupFilter === "business" ? "text-amber-400" : "text-blue-400",
      order: items.length + 1,
      published: true,
    });
    setModal(true);
  };

  const openEdit = (s: SkillItem) => {
    setEditing(s);
    setForm({
      name: s.name,
      category: s.category,
      group: s.group === "business" ? "business" : "technical",
      description: s.description || "",
      level: s.level,
      icon: s.icon || "Code2",
      color: s.color || "text-blue-400",
      order: s.order || 0,
      published: s.published !== false,
    });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/skills/${editing._id}`, form);
        onNotify("success", "Skill updated");
      } else {
        await api.post("/skills", form);
        onNotify("success", "Skill added");
      }
      setModal(false);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save skill");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/skills/${id}`);
      onNotify("success", "Skill deleted");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to delete skill");
    }
  };

  const moveSkill = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    setItems(reordered);
    try {
      await api.patch("/skills/reorder", { orderedIds: reordered.map((x) => x._id) });
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Reorder failed");
      load().catch(() => {});
    }
  };

  const displayed = items.filter((s) =>
    groupFilter === "all" ? true : (s.group || "technical") === groupFilter
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-lg font-bold">Skills ({displayed.length})</h2>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-white dark:bg-slate-900">
            {(["all", "technical", "business"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize ${
                  groupFilter === g
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
        >
          <Plus className="w-4 h-4" /> Add Skill
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-3 px-4">Skill</th>
              <th className="py-3 px-4">Pillar</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4 text-right">Level</th>
              <th className="py-3 px-4 text-right">Order</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {displayed.map((s, idx) => (
              <tr key={s._id}>
                <td className="py-2.5 px-4">
                  <div className="font-medium flex items-center gap-2">
                    <span>{s.name}</span>
                    {s.published === false && (
                      <span className="text-xs text-amber-500">(Hidden)</span>
                    )}
                  </div>
                  {s.description && (
                    <div className="text-xs text-slate-500 truncate max-w-xs">
                      {s.description}
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-4 capitalize text-xs font-semibold text-indigo-600 dark:text-sky-400">
                  {s.group || "technical"}
                </td>
                <td className="py-2.5 px-4 text-slate-500">{s.category}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">{s.level}%</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                  {groupFilter === "all" ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSkill(idx, -1)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                        aria-label="Move skill up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === displayed.length - 1}
                        onClick={() => moveSkill(idx, 1)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                        aria-label="Move skill down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    s.order
                  )}
                </td>
                <td className="py-2.5 px-4 text-right space-x-1">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(s._id)}
                    className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Skill" : "Add Skill"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <input
                required
                placeholder="Skill Name (e.g. TypeScript or Client Communication)"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.group}
                  onChange={(e) =>
                    setForm({ ...form, group: e.target.value as "technical" | "business" })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="technical">Technical Skill</option>
                  <option value="business">Business &amp; Management</option>
                </select>
                <input
                  required
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <input
                placeholder="Short description (optional)"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500">Level (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="Code2">Code2 (Frontend)</option>
                <option value="Database">Database (Backend)</option>
                <option value="Layout">Layout (Design)</option>
                <option value="Cloud">Cloud (DevOps)</option>
                <option value="Cpu">Cpu (Tools)</option>
                <option value="TrendingUp">TrendingUp (Business Growth)</option>
                <option value="Target">Target (Strategy)</option>
                <option value="MessageSquare">MessageSquare (Communication)</option>
                <option value="Handshake">Handshake (Client Relations)</option>
                <option value="Briefcase">Briefcase (Business Development)</option>
              </select>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                <span>Visible on Public Skills Page</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== EXPERIENCE PANEL ==================== */
export function AdminExperiencePanel({ onNotify, onDataChanged }: PanelProps) {
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    company: "",
    websiteUrl: "",
    employmentType: "Full-time",
    startDate: "",
    endDate: "",
    period: "",
    location: "",
    roleCategory: "hybrid" as "technical" | "business" | "hybrid",
    description: "",
    responsibilitiesText: "",
    achievementsText: "",
    technologiesText: "",
    businessImpact: "",
    order: 1,
    published: true,
  });

  const load = async () => {
    const res = await api.get<ExperienceItem[]>("/experiences/admin/all");
    setItems(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({
      title: "",
      company: "",
      websiteUrl: "",
      employmentType: "Full-time",
      startDate: "",
      endDate: "",
      period: "",
      location: "",
      roleCategory: "hybrid",
      description: "",
      responsibilitiesText: "",
      achievementsText: "",
      technologiesText: "",
      businessImpact: "",
      order: items.length + 1,
      published: true,
    });
    setModal(true);
  };

  const openEdit = (item: ExperienceItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      company: item.company,
      websiteUrl: item.websiteUrl || "",
      employmentType: item.employmentType || "Full-time",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      period: item.period || "",
      location: item.location || "",
      roleCategory: item.roleCategory || "hybrid",
      description: item.description,
      responsibilitiesText: (item.responsibilities || []).join("\n"),
      achievementsText: (item.achievements || []).join("\n"),
      technologiesText: (item.technologies || []).join(", "),
      businessImpact: item.businessImpact || "",
      order: item.order ?? 1,
      published: item.published !== false,
    });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      company: form.company,
      websiteUrl: form.websiteUrl.trim(),
      employmentType: form.employmentType,
      startDate: form.startDate,
      endDate: form.endDate,
      period:
        form.period ||
        (form.startDate || form.endDate
          ? `${form.startDate}${form.startDate && form.endDate ? " - " : ""}${form.endDate}`
          : ""),
      location: form.location,
      roleCategory: form.roleCategory,
      description: form.description,
      responsibilities: form.responsibilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      achievements: form.achievementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      businessImpact: form.businessImpact,
      order: Number(form.order) || 1,
      published: form.published,
    };
    try {
      if (editing) {
        await api.patch(`/experiences/${editing._id}`, payload);
        onNotify("success", "Experience updated");
      } else {
        await api.post("/experiences", payload);
        onNotify("success", "Experience added");
      }
      setModal(false);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save experience");
    }
  };

  const moveItem = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
    try {
      await api.patch("/experiences/reorder", { orderedIds: next.map((x) => x._id) });
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Reorder failed");
      load().catch(() => {});
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/experiences/${id}`);
      onNotify("success", "Experience deleted");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-lg font-bold">Work Experience ({items.length})</h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
        >
          <Plus className="w-4 h-4" /> Add Experience
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <div
            key={item._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2"
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <span>{item.title}</span>
                  {item.published === false && (
                    <span className="text-xs text-amber-500">(Hidden)</span>
                  )}
                </h3>
                <p className="text-xs text-indigo-600 dark:text-sky-400">
                  {item.company}
                  {item.period ? ` · ${item.period}` : ""}
                  {item.employmentType ? ` · ${item.employmentType}` : ""}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                  aria-label="Move experience up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                  aria-label="Move experience down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(item._id)}
                  className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
            {item.businessImpact && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Impact: {item.businessImpact}
              </p>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Experience" : "Add Experience"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Job Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  required
                  placeholder="Company"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  placeholder="Employment Type"
                  value={form.employmentType}
                  onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  placeholder="Start Date (2024)"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  placeholder="End Date (2026)"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  placeholder="Display Period (optional)"
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <input
                placeholder="Company Website URL (optional, e.g. https://darkvence.com)"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <select
                  value={form.roleCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      roleCategory: e.target.value as "technical" | "business" | "hybrid",
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="hybrid">Hybrid (Tech &amp; Business)</option>
                  <option value="technical">Technical Engineering</option>
                  <option value="business">Business Development</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Role Summary"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Key Responsibilities (one per line)"
                value={form.responsibilitiesText}
                onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Key Achievements (one per line)"
                value={form.achievementsText}
                onChange={(e) => setForm({ ...form, achievementsText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                placeholder="Technologies (comma separated, e.g. React, Node.js, MongoDB)"
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Business Impact Statement"
                value={form.businessImpact}
                onChange={(e) => setForm({ ...form, businessImpact: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                <span>Published on Public Experience Page</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== EDUCATION PANEL ==================== */
export function AdminEducationPanel({ onNotify, onDataChanged }: PanelProps) {
  const [items, setItems] = useState<EducationItem[]>([]);
  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    degree: "",
    school: "",
    period: "",
    achievementsText: "",
    order: 1,
  });

  const load = async () => {
    const res = await api.get<EducationItem[]>("/education?all=true");
    setItems(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ degree: "", school: "", period: "", achievementsText: "", order: items.length + 1 });
    setModal(true);
  };

  const openEdit = (edu: EducationItem) => {
    setEditing(edu);
    setForm({
      degree: edu.degree,
      school: edu.school,
      period: edu.period || "",
      achievementsText: (edu.achievements || []).join(", "),
      order: edu.order ?? 1,
    });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      degree: form.degree,
      school: form.school,
      period: form.period,
      achievements: form.achievementsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      order: Number(form.order) || 1,
    };
    try {
      if (editing) {
        await api.patch(`/education/${editing._id}`, payload);
        onNotify("success", "Education updated");
      } else {
        await api.post("/education", payload);
        onNotify("success", "Education added");
      }
      setModal(false);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save education");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/education/${id}`);
      onNotify("success", "Education deleted");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-lg font-bold">Education ({items.length})</h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
        >
          <Plus className="w-4 h-4" /> Add Education
        </button>
      </div>

      <div className="space-y-3">
        {items.map((edu) => (
          <div
            key={edu._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-bold">{edu.degree}</h3>
              <p className="text-sm text-slate-500">
                {edu.school} {edu.period ? `· ${edu.period}` : ""}
              </p>
              <p className="text-xs text-indigo-600 dark:text-sky-400 mt-1">
                {(edu.achievements || []).join(" · ")}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => openEdit(edu)}
                className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => remove(edu._id)}
                className="p-2 rounded hover:bg-red-500/10 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Education" : "Add Education"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <input
                required
                placeholder="Degree / Certificate"
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                required
                placeholder="Institution"
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                placeholder="Study Period (e.g. 2025 - 2029)"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <input
                placeholder="Achievements (comma separated)"
                value={form.achievementsText}
                onChange={(e) => setForm({ ...form, achievementsText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== SERVICES PANEL ==================== */
export function AdminServicesPanel({ onNotify, onDataChanged }: PanelProps) {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    icon: "Layers",
    timeline: "",
    featuresText: "",
    published: true,
    order: 1,
  });

  const load = async () => {
    const res = await api.get<ServiceItem[]>("/services?all=true");
    setItems(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({
      title: "",
      description: "",
      icon: "Layers",
      timeline: "",
      featuresText: "",
      published: true,
      order: items.length + 1,
    });
    setModal(true);
  };

  const openEdit = (s: ServiceItem) => {
    setEditing(s);
    setForm({
      title: s.title,
      description: s.description,
      icon: s.icon || "Layers",
      timeline: s.timeline || "",
      featuresText: (s.features || []).join("\n"),
      published: s.published !== false,
      order: s.order ?? 1,
    });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      icon: form.icon,
      timeline: form.timeline,
      features: form.featuresText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      published: form.published,
      order: Number(form.order) || 1,
    };
    try {
      if (editing) {
        await api.patch(`/services/${editing._id}`, payload);
        onNotify("success", "Service updated");
      } else {
        await api.post("/services", payload);
        onNotify("success", "Service added");
      }
      setModal(false);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save service");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/services/${id}`);
      onNotify("success", "Service deleted");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-lg font-bold">Services ({items.length})</h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
        >
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((srv) => (
          <div
            key={srv._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-bold">{srv.title}</h3>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(srv)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(srv._id)}
                  className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500">{srv.timeline}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{srv.description}</p>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Service" : "Add Service"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <input
                required
                placeholder="Service Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="Layers">Layers</option>
                  <option value="Briefcase">Briefcase</option>
                  <option value="Server">Server</option>
                  <option value="Sparkles">Sparkles</option>
                  <option value="Code2">Code2</option>
                  <option value="Cpu">Cpu</option>
                </select>
                <input
                  placeholder="Timeline (e.g. 2 - 4 weeks)"
                  value={form.timeline}
                  onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Features (one per line)"
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TESTIMONIALS PANEL ==================== */
export function AdminTestimonialsPanel({ onNotify, onDataChanged }: PanelProps) {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    role: "",
    company: "",
    quote: "",
    rating: 5,
    status: "approved" as "approved" | "hidden" | "pending",
  });

  const load = async () => {
    const res = await api.get<TestimonialItem[]>("/testimonials/admin/all");
    setItems(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", role: "", company: "", quote: "", rating: 5, status: "approved" });
    setModal(true);
  };

  const openEdit = (t: TestimonialItem) => {
    setEditing(t);
    setForm({
      name: t.name,
      role: t.role,
      company: t.company || "",
      quote: t.quote,
      rating: t.rating || 5,
      status: t.status || "approved",
    });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/testimonials/${editing._id}`, form);
        onNotify("success", "Testimonial updated");
      } else {
        await api.post("/testimonials", form);
        onNotify("success", "Testimonial added");
      }
      setModal(false);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Save failed");
    }
  };

  const toggleStatus = async (t: TestimonialItem) => {
    const nextStatus = t.status === "approved" ? "hidden" : "approved";
    try {
      await api.patch(`/testimonials/${t._id}/status`, { status: nextStatus });
      onNotify("success", `Testimonial ${nextStatus}`);
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Status update failed");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/testimonials/${id}`);
      onNotify("success", "Testimonial deleted");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-lg font-bold">Testimonials ({items.length})</h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((t) => (
          <div
            key={t._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold">{t.name}</h3>
                <p className="text-xs text-slate-500">
                  {t.role} {t.company ? `· ${t.company}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleStatus(t)}
                  title={t.status === "approved" ? "Hide testimonial" : "Approve testimonial"}
                  className={`p-1.5 rounded text-xs font-medium inline-flex items-center gap-1 ${
                    t.status === "approved"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {t.status === "approved" ? <Check className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span className="capitalize">{t.status}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(t._id)}
                  className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">&ldquo;{t.quote}&rdquo;</p>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Testimonial" : "Add Testimonial"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <input
                required
                placeholder="Client Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  placeholder="Company"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Testimonial Quote"
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "approved" | "hidden" | "pending",
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="approved">Approved</option>
                  <option value="hidden">Hidden</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
