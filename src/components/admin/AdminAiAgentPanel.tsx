import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { api, ApiClientError } from "@/lib/api";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

type SubTab = "general" | "knowledge" | "model" | "analytics" | "conversations";

type AiProviderId = "gemini" | "groq" | "openrouter";

type KnowledgeCategory =
  | "profile"
  | "skills"
  | "project"
  | "business"
  | "service"
  | "experience"
  | "goal"
  | "faq";

interface AdminAiSettings {
  enabled: boolean;
  floatingButtonEnabled: boolean;
  showOnHomepageOnly: boolean;
  agentName: string;
  agentRole: string;
  description: string;
  avatarStyle: "orb" | "bot" | "sparkles" | "initials";
  avatarUrl: string;
  welcomeMessage: string;
  availabilityStatus: "online" | "busy" | "offline";
  availabilityLabel: string;
  suggestedQuestions: string[];
  provider: AiProviderId;
  modelId: string;
  systemInstructions: string;
  maxResponseLength: number;
  maxHistoryMessages: number;
  rateLimitPerMinute: number;
  requestTimeoutMs: number;
  fallbackMessage: string;
  quotaExceededMessage: string;
  retentionDays: number;
  providerEnvStatus?: Record<AiProviderId, { configured: boolean; defaultModel: string }>;
}

interface KnowledgeEntry {
  _id: string;
  category: KnowledgeCategory;
  title: string;
  content: string;
  tags: string[];
  priority: number;
  published: boolean;
}

interface AnalyticsData {
  totalConversations: number;
  totalMessages: number;
  providerErrors: number;
  quotaExceededEvents: number;
  fallbackResponses: number;
  storedConversations?: number;
  topQuestions: Array<{ question: string; count: number; lastAskedAt: string }>;
  dailyUsage: Array<{
    date: string;
    conversations: number;
    messages: number;
    errors: number;
    quotaExceeded: number;
  }>;
}

interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  usedFallback?: boolean;
  providerStatus?: string;
}

interface ConversationRecord {
  _id: string;
  sessionId: string;
  lastQuestion: string;
  summary: string;
  messageCount: number;
  provider: string;
  modelId: string;
  messages: ConversationMessage[];
  updatedAt?: string;
}

const DEFAULT_SETTINGS: AdminAiSettings = {
  enabled: true,
  floatingButtonEnabled: true,
  showOnHomepageOnly: true,
  agentName: "Jahid AI Assistant",
  agentRole: "Personal Portfolio AI Agent",
  description:
    "Personal AI assistant representing MD Jahid Hossain — Full-Stack Developer & Backend-Focused MERN Engineer.",
  avatarStyle: "orb",
  avatarUrl: "",
  welcomeMessage:
    "Hi! I'm Jahid AI, the personal AI assistant of MD Jahid Hossain. Ask me about his technical skills, education, development expertise, or portfolio projects!",
  availabilityStatus: "online",
  availabilityLabel: "Available for Inquiries",
  suggestedQuestions: [
    "Who is MD Jahid Hossain?",
    "What technologies does Jahid use?",
    "Tell me about his projects.",
    "What is his education background?",
    "What development services does he offer?",
    "How can I contact or hire him?",
  ],
  provider: "gemini",
  modelId: "gemini-4-hydrogen",
  systemInstructions:
    "Represent MD Jahid Hossain professionally. Answer questions about his personal profile, education, technical skills, development expertise, portfolio projects, and professional interests using only verified information. Do not invent facts or provide information about unrelated companies or businesses.",
  maxResponseLength: 750,
  maxHistoryMessages: 10,
  rateLimitPerMinute: 12,
  requestTimeoutMs: 15000,
  fallbackMessage:
    "Live AI responses are temporarily unavailable right now. Feel free to explore MD Jahid Hossain's projects, skills, and education across the portfolio, or send a message via the Contact page.",
  quotaExceededMessage:
    "Jahid AI has reached its free-tier request limit for the moment. Please try again shortly or reach out directly through the Contact page.",
  retentionDays: 30,
};

const MODEL_PRESETS: Record<AiProviderId, Array<{ id: string; label: string }>> = {
  gemini: [
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (Free-Tier Recommended)" },
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite (Lightweight)" },
  ],
  groq: [
    { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant (Free Tier)" },
    { id: "gemma2-9b-it", label: "Gemma 2 9B IT (Free Tier)" },
  ],
  openrouter: [
    { id: "meta-llama/llama-3.2-3b-instruct:free", label: "Llama 3.2 3B Instruct (Free)" },
    { id: "google/gemma-2-9b-it:free", label: "Gemma 2 9B (Free)" },
  ],
};

const CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  profile: "Personal Profile",
  skills: "Technical Skills",
  project: "Projects",
  business: "Professional Focus",
  service: "Developer Services",
  experience: "Experience & Expertise",
  goal: "Goals & Interests",
  faq: "FAQ",
};

const EMPTY_KNOWLEDGE_FORM = {
  category: "faq" as KnowledgeCategory,
  title: "",
  content: "",
  tagsText: "",
  priority: 7,
  published: true,
};

export default function AdminAiAgentPanel({ onNotify, onDataChanged }: Props) {
  const [subTab, setSubTab] = useState<SubTab>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState<AdminAiSettings>(DEFAULT_SETTINGS);
  const [newQuestionInput, setNewQuestionInput] = useState("");

  const [knowledge, setKnowledge] = useState<KnowledgeEntry[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingKnowledgeId, setEditingKnowledgeId] = useState<string | null>(null);
  const [knowledgeForm, setKnowledgeForm] = useState(EMPTY_KNOWLEDGE_FORM);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [expandedConvId, setExpandedConvId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, kbRes, analyticsRes, convRes] = await Promise.all([
        api.get<AdminAiSettings>("/admin/ai-agent/settings"),
        api.get<KnowledgeEntry[]>("/admin/ai-agent/knowledge"),
        api.get<AnalyticsData>("/admin/ai-agent/analytics"),
        api.get<ConversationRecord[]>("/admin/ai-agent/conversations"),
      ]);
      setSettings({ ...DEFAULT_SETTINGS, ...settingsRes.data });
      setKnowledge(kbRes.data || []);
      setAnalytics(analyticsRes.data);
      setConversations(convRes.data || []);
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Failed to load AI Agent workspace"
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const { providerEnvStatus: _ignored, ...payload } = settings;
      const res = await api.put<AdminAiSettings>("/admin/ai-agent/settings", payload);
      setSettings({ ...DEFAULT_SETTINGS, ...res.data });
      await onDataChanged();
      onNotify("success", "AI Agent settings saved successfully.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Could not save AI Agent settings"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddSuggestedQuestion = () => {
    const clean = newQuestionInput.trim();
    if (!clean || settings.suggestedQuestions.length >= 8) return;
    if (!settings.suggestedQuestions.includes(clean)) {
      setSettings((prev) => ({
        ...prev,
        suggestedQuestions: [...prev.suggestedQuestions, clean],
      }));
    }
    setNewQuestionInput("");
  };

  const handleRemoveSuggestedQuestion = (q: string) => {
    if (settings.suggestedQuestions.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      suggestedQuestions: prev.suggestedQuestions.filter((item) => item !== q),
    }));
  };

  const handleSaveKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    const tags = knowledgeForm.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      category: knowledgeForm.category,
      title: knowledgeForm.title.trim(),
      content: knowledgeForm.content.trim(),
      tags,
      priority: Number(knowledgeForm.priority) || 5,
      published: knowledgeForm.published,
    };

    try {
      if (editingKnowledgeId) {
        const res = await api.put<KnowledgeEntry>(
          `/admin/ai-agent/knowledge/${editingKnowledgeId}`,
          payload
        );
        setKnowledge((prev) =>
          prev.map((item) => (item._id === editingKnowledgeId ? res.data : item))
        );
        onNotify("success", "Knowledge entry updated.");
      } else {
        const res = await api.post<KnowledgeEntry>("/admin/ai-agent/knowledge", payload);
        setKnowledge((prev) => [res.data, ...prev]);
        onNotify("success", "Knowledge entry added.");
      }
      setEditingKnowledgeId(null);
      setKnowledgeForm(EMPTY_KNOWLEDGE_FORM);
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Failed to save knowledge entry"
      );
    }
  };

  const handleEditKnowledge = (entry: KnowledgeEntry) => {
    setEditingKnowledgeId(entry._id);
    setKnowledgeForm({
      category: entry.category,
      title: entry.title,
      content: entry.content,
      tagsText: (entry.tags || []).join(", "),
      priority: entry.priority ?? 5,
      published: entry.published !== false,
    });
  };

  const handleDeleteKnowledge = async (id: string) => {
    try {
      await api.delete(`/admin/ai-agent/knowledge/${id}`);
      setKnowledge((prev) => prev.filter((item) => item._id !== id));
      if (editingKnowledgeId === id) {
        setEditingKnowledgeId(null);
        setKnowledgeForm(EMPTY_KNOWLEDGE_FORM);
      }
      onNotify("success", "Knowledge entry deleted.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Failed to delete knowledge entry"
      );
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await api.delete(`/admin/ai-agent/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      onNotify("success", "Conversation record deleted.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Failed to delete conversation"
      );
    }
  };

  const handleClearConversations = async () => {
    try {
      await api.delete("/admin/ai-agent/conversations");
      setConversations([]);
      setConfirmClearAll(false);
      onNotify("success", "All stored AI conversation records cleared.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof ApiClientError ? err.message : "Failed to clear conversations"
      );
    }
  };

  const filteredKnowledge = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return knowledge.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [knowledge, categoryFilter, searchQuery]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 animate-pulse" />
        <div className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 animate-pulse" />
      </div>
    );
  }

  const activeProviderConfigured = Boolean(
    settings.providerEnvStatus?.[settings.provider]?.configured
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white/85 dark:bg-[#0c1121]/85 backdrop-blur-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{
              background: "linear-gradient(135deg, #4f46e5, #7c3aed, #0ea5e9)",
              boxShadow: "0 10px 24px -8px rgba(79,70,229,0.55)",
            }}
          >
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Jahid AI Agent Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Manage your personal portfolio AI assistant, verified knowledge base, free-tier model provider, analytics, and conversations.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadAll()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          {(subTab === "general" || subTab === "model" || subTab === "conversations") && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveSettings()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 shadow-md shadow-indigo-500/25 transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "general", label: "General Settings", icon: Settings },
            { id: "knowledge", label: "Knowledge Base", icon: BookOpen },
            { id: "model", label: "AI Configuration", icon: Cpu },
            { id: "analytics", label: "Chat Analytics", icon: BarChart3 },
            { id: "conversations", label: "Conversations", icon: MessageSquare },
          ] as Array<{ id: SubTab; label: string; icon: typeof Settings }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? "text-white border-indigo-500 bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/20"
                  : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-400/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: GENERAL SETTINGS */}
      {subTab === "general" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Visibility &amp; Availability</h2>

            <div className="space-y-3">
              {[
                {
                  key: "enabled" as const,
                  title: "Enable AI Agent",
                  desc: "Master toggle for visitor chat API and assistant widget.",
                },
                {
                  key: "floatingButtonEnabled" as const,
                  title: "Show Floating Launcher Button",
                  desc: "Displays the floating Ask Jahid AI launcher button on the site.",
                },
                {
                  key: "showOnHomepageOnly" as const,
                  title: "Homepage Only Visibility",
                  desc: "Show floating AI assistant exclusively on the homepage.",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings[item.key])}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 rounded accent-indigo-600"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Availability Status</label>
                <select
                  value={settings.availabilityStatus}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      availabilityStatus: e.target.value as "online" | "busy" | "offline",
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="online">Online</option>
                  <option value="busy">Busy</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Availability Label</label>
                <input
                  type="text"
                  value={settings.availabilityLabel}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, availabilityLabel: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Identity &amp; Welcome Copy</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Agent Name</label>
                <input
                  type="text"
                  value={settings.agentName}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, agentName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Avatar Style</label>
                <select
                  value={settings.avatarStyle}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      avatarStyle: e.target.value as AdminAiSettings["avatarStyle"],
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="orb">Bot Orb</option>
                  <option value="bot">Robot Icon</option>
                  <option value="sparkles">Sparkles Icon</option>
                  <option value="initials">Initials Badge (JA)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Custom Avatar Image URL (Optional)
              </label>
              <input
                type="text"
                value={settings.avatarUrl}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, avatarUrl: e.target.value }))
                }
                placeholder="https://... or /uploads/..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Agent Description</label>
              <textarea
                rows={2}
                value={settings.description}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Welcome Message</label>
              <textarea
                rows={3}
                value={settings.welcomeMessage}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, welcomeMessage: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Suggested Questions ({settings.suggestedQuestions.length}/8)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {settings.suggestedQuestions.map((q) => (
                  <span
                    key={q}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200"
                  >
                    <span>{q}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSuggestedQuestion(q)}
                      aria-label={`Remove ${q}`}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newQuestionInput}
                  onChange={(e) => setNewQuestionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSuggestedQuestion();
                    }
                  }}
                  placeholder="Add suggested question..."
                  className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddSuggestedQuestion}
                  className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: KNOWLEDGE BASE MANAGEMENT */}
      {subTab === "knowledge" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Knowledge Form */}
          <form
            onSubmit={handleSaveKnowledge}
            className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold">
                {editingKnowledgeId ? "Edit Knowledge Entry" : "Add Verified Knowledge"}
              </h2>
              {editingKnowledgeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingKnowledgeId(null);
                    setKnowledgeForm(EMPTY_KNOWLEDGE_FORM);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-indigo-500"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Category</label>
                <select
                  value={knowledgeForm.category}
                  onChange={(e) =>
                    setKnowledgeForm((prev) => ({
                      ...prev,
                      category: e.target.value as KnowledgeCategory,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                >
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Priority (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={knowledgeForm.priority}
                  onChange={(e) =>
                    setKnowledgeForm((prev) => ({
                      ...prev,
                      priority: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Title</label>
              <input
                type="text"
                required
                minLength={2}
                value={knowledgeForm.title}
                onChange={(e) =>
                  setKnowledgeForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Next.js & TypeScript Architecture"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Verified Facts &amp; Details
              </label>
              <textarea
                rows={5}
                required
                minLength={5}
                value={knowledgeForm.content}
                onChange={(e) =>
                  setKnowledgeForm((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder="Provide accurate, factual context for Jahid AI..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Search Tags (comma-separated)
              </label>
              <input
                type="text"
                value={knowledgeForm.tagsText}
                onChange={(e) =>
                  setKnowledgeForm((prev) => ({ ...prev, tagsText: e.target.value }))
                }
                placeholder="react, typescript, nodejs, mongodb"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={knowledgeForm.published}
                onChange={(e) =>
                  setKnowledgeForm((prev) => ({ ...prev, published: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
              <span>Active in AI Retrieval Context</span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>{editingKnowledgeId ? "Update Entry" : "Add Knowledge Entry"}</span>
            </button>
          </form>

          {/* Knowledge List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search knowledge entries..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-sm"
              >
                <option value="all">All Categories ({knowledge.length})</option>
                {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {filteredKnowledge.map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
                          {CATEGORY_LABELS[entry.category] || entry.category}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Priority {entry.priority}/10
                        </span>
                        {!entry.published && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
                            Paused
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {entry.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditKnowledge(entry)}
                        aria-label={`Edit ${entry.title}`}
                        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-indigo-500 hover:bg-indigo-500/10"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteKnowledge(entry._id)}
                        aria-label={`Delete ${entry.title}`}
                        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {entry.content}
                  </p>
                  {entry.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {filteredKnowledge.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                  No matching knowledge entries found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: AI MODEL & SAFETY CONFIGURATION */}
      {subTab === "model" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold">Free-Tier Provider &amp; Model</h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  activeProviderConfigured
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {activeProviderConfigured
                    ? "Server Environment Connected"
                    : "Server Secret Not Set"}
                </span>
              </span>
            </div>

            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              API credentials stay strictly on the backend server via environment variables and are never sent to or stored in the browser.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">AI Provider</label>
                <select
                  value={settings.provider}
                  onChange={(e) => {
                    const nextProvider = e.target.value as AiProviderId;
                    setSettings((prev) => ({
                      ...prev,
                      provider: nextProvider,
                      modelId: MODEL_PRESETS[nextProvider][0].id,
                    }));
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="gemini">Google Gemini Free Tier</option>
                  <option value="groq">Groq Free Tier (Llama / Gemma)</option>
                  <option value="openrouter">OpenRouter Free Models</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Recommended Preset</label>
                <select
                  value={
                    MODEL_PRESETS[settings.provider].some((m) => m.id === settings.modelId)
                      ? settings.modelId
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setSettings((prev) => ({ ...prev, modelId: e.target.value }));
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="">Custom Model ID</option>
                  {MODEL_PRESETS[settings.provider].map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Model ID</label>
              <input
                type="text"
                value={settings.modelId}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, modelId: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                System Instructions
              </label>
              <textarea
                rows={5}
                value={settings.systemInstructions}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    systemInstructions: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 space-y-4">
            <h2 className="font-display text-base font-bold">
              Limits, Timeout &amp; Graceful Fallbacks
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Max Response Length (chars)
                </label>
                <input
                  type="number"
                  min={150}
                  max={3000}
                  value={settings.maxResponseLength}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      maxResponseLength: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  History Context Limit (turns)
                </label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={settings.maxHistoryMessages}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      maxHistoryMessages: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Rate Limit (msgs / minute)
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={settings.rateLimitPerMinute}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      rateLimitPerMinute: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Request Timeout (ms)
                </label>
                <input
                  type="number"
                  min={3000}
                  max={45000}
                  step={500}
                  value={settings.requestTimeoutMs}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      requestTimeoutMs: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Unavailable Fallback Message
              </label>
              <textarea
                rows={3}
                value={settings.fallbackMessage}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, fallbackMessage: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Free-Tier Quota Exhausted Message
              </label>
              <textarea
                rows={3}
                value={settings.quotaExceededMessage}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    quotaExceededMessage: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: ANALYTICS */}
      {subTab === "analytics" && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: "Total Conversations", value: analytics.totalConversations, icon: MessageSquare },
              { label: "Total Messages", value: analytics.totalMessages, icon: Activity },
              { label: "Fallback Replies", value: analytics.fallbackResponses, icon: CheckCircle2 },
              { label: "Quota Events", value: analytics.quotaExceededEvents, icon: BarChart3 },
              { label: "Provider Errors", value: analytics.providerErrors, icon: Cpu },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-4"
                >
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-xs font-medium">{stat.label}</span>
                    <Icon className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="font-display text-2xl font-extrabold tabular-nums">
                    {stat.value}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5">
              <h3 className="font-display text-base font-bold mb-3">
                Frequently Asked Questions
              </h3>
              {analytics.topQuestions?.length ? (
                <div className="space-y-2.5">
                  {analytics.topQuestions.map((q, idx) => (
                    <div
                      key={`${q.question}-${idx}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50"
                    >
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {q.question}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 shrink-0 tabular-nums">
                        {q.count}×
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No visitor questions recorded yet.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5">
              <h3 className="font-display text-base font-bold mb-3">Daily Activity</h3>
              {analytics.dailyUsage?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2 pr-3">Date</th>
                        <th className="py-2 pr-3">Chats</th>
                        <th className="py-2 pr-3">Msgs</th>
                        <th className="py-2 pr-3">Quota</th>
                        <th className="py-2">Errors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...analytics.dailyUsage].reverse().map((row) => (
                        <tr
                          key={row.date}
                          className="border-b border-slate-100 dark:border-slate-800/60 tabular-nums"
                        >
                          <td className="py-2 pr-3 font-medium">{row.date}</td>
                          <td className="py-2 pr-3">{row.conversations}</td>
                          <td className="py-2 pr-3">{row.messages}</td>
                          <td className="py-2 pr-3">{row.quotaExceeded}</td>
                          <td className="py-2">{row.errors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Daily statistics will appear once visitors start chatting.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: CONVERSATIONS & RETENTION */}
      {subTab === "conversations" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Conversation Retention (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={settings.retentionDays}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      retentionDays: Number(e.target.value),
                    }))
                  }
                  className="w-36 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-sm"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                Conversations are anonymized using session IDs (no visitor PII collected) and automatically pruned after the retention window.
              </p>
            </div>

            {conversations.length > 0 && (
              <div className="shrink-0">
                {!confirmClearAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Conversations</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleClearConversations()}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3">
            {conversations.map((conv) => {
              const expanded = expandedConvId === conv._id;
              return (
                <div
                  key={conv._id}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0c1121]/85 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedConvId(expanded ? null : conv._id)
                      }
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {conv.sessionId}
                        </span>
                        <span className="text-[11px] text-indigo-500 font-semibold">
                          {conv.messageCount} messages
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {conv.provider}:{conv.modelId}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {conv.summary || conv.lastQuestion || "Conversation"}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDeleteConversation(conv._id)}
                      aria-label={`Delete conversation ${conv.sessionId}`}
                      className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-500/10 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {expanded && (
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2 max-h-72 overflow-y-auto">
                      {(conv.messages || []).map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-2.5 rounded-xl text-xs ${
                            msg.role === "user"
                              ? "bg-indigo-500/10 border border-indigo-500/20"
                              : "bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          <div className="font-semibold mb-1 capitalize">
                            {msg.role === "user" ? "Visitor" : "Jahid AI"}
                          </div>
                          <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                            {msg.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {conversations.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                No visitor conversations are stored right now.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
