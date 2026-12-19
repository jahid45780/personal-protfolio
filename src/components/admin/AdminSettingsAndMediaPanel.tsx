import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, Save, KeyRound, Eye, Send, X } from "lucide-react";
import { api } from "@/lib/api";
import {
  usePortfolio,
  type SiteSettingsData,
  type SocialLinkItem,
  type ResumeItem,
} from "@/context/PortfolioContext";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

interface AdminSettingsResponse {
  published: SiteSettingsData;
  hasDraft: boolean;
  draft: SiteSettingsData | null;
}

/* ==================== HERO & ABOUT CMS ==================== */
export function AdminHeroAboutPanel({ onNotify, onDataChanged }: Props) {
  const { setPreviewDraftMode } = usePortfolio();
  const navigate = useNavigate();

  const [branding, setBranding] = useState<NonNullable<SiteSettingsData["branding"]>>({
    primaryTitle: "Full Stack Developer & Business Development Manager",
    tagline: "Building Scalable Digital Solutions. Driving Business Growth.",
    positioning: "",
  });
  const [company, setCompany] = useState<NonNullable<SiteSettingsData["company"]>>({
    enabled: true,
    companyName: "DARKVENCE",
    websiteUrl: "https://darkvence.com",
    jobTitle: "Business Development Manager",
    description:
      "Working at the intersection of technology and business growth, helping connect digital solutions with business opportunities through strategic planning, client communication, and technology-driven solutions.",
    linkLabel: "Visit Company Website",
    employmentDates: "",
    showInAbout: true,
    showInExperience: true,
    showInFooter: true,
  });
  const [hero, setHero] = useState<SiteSettingsData["hero"] | null>(null);
  const [about, setAbout] = useState<SiteSettingsData["about"] | null>(null);
  const [wordsText, setWordsText] = useState("");
  const [rolesText, setRolesText] = useState("");
  const [techPillarsText, setTechPillarsText] = useState("");
  const [bizPillarsText, setBizPillarsText] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    try {
      const res = await api.get<AdminSettingsResponse>("/site-settings/admin");
      const source = res.data.hasDraft && res.data.draft ? res.data.draft : res.data.published;
      setHasDraft(res.data.hasDraft);
      if (source.branding) setBranding({ ...source.branding });
      if (source.company) setCompany({ ...source.company });
      setHero({ ...source.hero });
      setAbout({
        ...source.about,
        stats: [...(source.about?.stats || [])],
        techBadges: [...(source.about?.techBadges || [])],
      });
      setWordsText((source.hero?.animatedWords || []).join("\n"));
      setRolesText((source.hero?.roleIndicators || []).join("\n"));
      setTechPillarsText((source.about?.technicalExpertise || []).join("\n"));
      setBizPillarsText((source.about?.businessExpertise || []).join("\n"));
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to load CMS settings");
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleUploadProfile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "hero" | "about"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      if (target === "hero" && hero) {
        setHero({ ...hero, profileImage: res.data.url });
      } else if (target === "about" && about) {
        setAbout({ ...about, profileImage: res.data.url });
      }
      onNotify("success", "Image uploaded");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Upload failed");
    }
  };

  const buildPayload = () => {
    if (!hero || !about) return null;
    return {
      branding,
      company,
      hero: {
        ...hero,
        animatedWords: wordsText
          .split("\n")
          .map((w) => w.trim())
          .filter(Boolean),
        roleIndicators: rolesText
          .split("\n")
          .map((w) => w.trim())
          .filter(Boolean),
      },
      about: {
        ...about,
        technicalExpertise: techPillarsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        businessExpertise: bizPillarsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        techBadges: (about.techBadges || [])
          .map((b) => ({
            name: (b.name || "").trim(),
            imageUrl: (b.imageUrl || "").trim(),
          }))
          .filter((b) => b.name.length > 0),
      },
    };
  };

  const handleSaveDraft = async () => {
    const payload = buildPayload();
    if (!payload) return;
    setSaving(true);
    try {
      const res = await api.put<AdminSettingsResponse>("/site-settings/draft", payload);
      setHasDraft(res.data.hasDraft);
      onNotify("success", "Branding, Hero & About draft saved");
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

  const handleDiscardDraft = async () => {
    setSaving(true);
    try {
      await api.post("/site-settings/discard-draft");
      await loadSettings();
      onNotify("success", "Draft discarded");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to discard draft");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLive = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    setSaving(true);
    try {
      await api.post("/site-settings/publish", {
        ...payload,
        snapshotLabel: "Branding, Hero & About Live Publish",
      });
      setHasDraft(false);
      onNotify("success", "Branding, Hero & About published live");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to publish settings");
    } finally {
      setSaving(false);
    }
  };

  const updateStat = (idx: number, field: "label" | "value", val: string) => {
    if (!about) return;
    const nextStats = [...(about.stats || [])];
    nextStats[idx] = { ...nextStats[idx], [field]: val };
    setAbout({ ...about, stats: nextStats });
  };

  const addStat = () => {
    if (!about) return;
    setAbout({
      ...about,
      stats: [...(about.stats || []), { label: "New Metric", value: "10+" }],
    });
  };

  const removeStat = (idx: number) => {
    if (!about) return;
    setAbout({
      ...about,
      stats: (about.stats || []).filter((_, i) => i !== idx),
    });
  };

  const updateTechBadge = (idx: number, field: "name" | "imageUrl", val: string) => {
    if (!about) return;
    const nextBadges = [...(about.techBadges || [])];
    nextBadges[idx] = { ...nextBadges[idx], [field]: val };
    setAbout({ ...about, techBadges: nextBadges });
  };

  const addTechBadge = () => {
    if (!about) return;
    const current = about.techBadges || [];
    if (current.length >= 12) {
      onNotify("error", "Maximum of 12 floating technology badges supported");
      return;
    }
    setAbout({
      ...about,
      techBadges: [...current, { name: "Next.js", imageUrl: "" }],
    });
  };

  const removeTechBadge = (idx: number) => {
    if (!about) return;
    setAbout({
      ...about,
      techBadges: (about.techBadges || []).filter((_, i) => i !== idx),
    });
  };

  const moveTechBadge = (idx: number, direction: -1 | 1) => {
    if (!about) return;
    const nextBadges = [...(about.techBadges || [])];
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= nextBadges.length) return;
    const [moved] = nextBadges.splice(idx, 1);
    nextBadges.splice(targetIdx, 0, moved);
    setAbout({ ...about, techBadges: nextBadges });
  };

  const handleUploadTechBadge = async (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file || !about) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      const nextBadges = [...(about.techBadges || [])];
      if (nextBadges[idx]) {
        nextBadges[idx] = { ...nextBadges[idx], imageUrl: res.data.url };
        setAbout({ ...about, techBadges: nextBadges });
        onNotify("success", "Technology badge icon uploaded");
      }
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Upload failed");
    }
  };

  if (!hero || !about) {
    return (
      <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 animate-pulse" />
    );
  }

  return (
    <form onSubmit={handleSaveLive} className="space-y-8">
      {/* Draft / Preview / Publish Toolbar */}
      <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold flex items-center gap-2">
            <span>Branding, Hero &amp; About CMS</span>
            {hasDraft && (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                (Editing Saved Draft)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Save drafts for live preview or publish immediately with automatic snapshot backup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasDraft && (
            <button
              type="button"
              disabled={saving}
              onClick={handleDiscardDraft}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
            >
              <X className="w-3.5 h-3.5" />
              <span>Discard Draft</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePreviewDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Site</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{saving ? "Publishing..." : "Publish Live"}</span>
          </button>
        </div>
      </div>

      {/* Personal Branding */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Personal Branding Positioning</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Primary Title</label>
            <input
              value={branding.primaryTitle}
              onChange={(e) => setBranding({ ...branding, primaryTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Professional Tagline</label>
            <input
              value={branding.tagline}
              onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Brand Positioning Statement</label>
          <textarea
            rows={2}
            value={branding.positioning}
            onChange={(e) => setBranding({ ...branding, positioning: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
      </div>

      {/* Company Affiliation (DARKVENCE) CMS */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">
              Company Affiliation (DARKVENCE)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control company details, website link, employment dates, and visibility across About, Experience, and Footer.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={company.enabled}
              onChange={(e) => setCompany({ ...company, enabled: e.target.checked })}
            />
            <span>Enable Company Affiliation</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Company Name</label>
            <input
              value={company.companyName}
              onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
              placeholder="DARKVENCE"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Official Website URL</label>
            <input
              value={company.websiteUrl}
              onChange={(e) => setCompany({ ...company, websiteUrl: e.target.value })}
              placeholder="https://darkvence.com"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Job Title / Role</label>
            <input
              value={company.jobTitle}
              onChange={(e) => setCompany({ ...company, jobTitle: e.target.value })}
              placeholder="Business Development Manager"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Company Link Label</label>
            <input
              value={company.linkLabel}
              onChange={(e) => setCompany({ ...company, linkLabel: e.target.value })}
              placeholder="Visit Company Website"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Employment Dates (Optional — leave blank if unspecified)
          </label>
          <input
            value={company.employmentDates}
            onChange={(e) => setCompany({ ...company, employmentDates: e.target.value })}
            placeholder="e.g. 2025 - Present (Admin-managed)"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Company Affiliation Description</label>
          <textarea
            rows={2}
            value={company.description}
            onChange={(e) => setCompany({ ...company, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm">
            <input
              type="checkbox"
              checked={company.showInAbout}
              onChange={(e) => setCompany({ ...company, showInAbout: e.target.checked })}
            />
            <span>Show in About Me</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm">
            <input
              type="checkbox"
              checked={company.showInExperience}
              onChange={(e) => setCompany({ ...company, showInExperience: e.target.checked })}
            />
            <span>Show in Experience</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm">
            <input
              type="checkbox"
              checked={company.showInFooter}
              onChange={(e) => setCompany({ ...company, showInFooter: e.target.checked })}
            />
            <span>Show in Footer</span>
          </label>
        </div>
      </div>

      {/* Hero Section CMS */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Hero Section CMS</h2>

        <div>
          <label className="block text-xs font-semibold mb-1">Main Hero Headline</label>
          <input
            value={hero.headline || ""}
            onChange={(e) => setHero({ ...hero, headline: e.target.value })}
            placeholder="Building Digital Experiences. Empowering Business Growth."
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-medium"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Profile Name</label>
            <input
              value={hero.profileName}
              onChange={(e) => setHero({ ...hero, profileName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Professional Title</label>
            <input
              value={hero.professionalTitle}
              onChange={(e) => setHero({ ...hero, professionalTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Greeting Text</label>
            <input
              value={hero.greeting}
              onChange={(e) => setHero({ ...hero, greeting: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Availability Notice</label>
            <input
              value={hero.availabilityText}
              onChange={(e) => setHero({ ...hero, availabilityText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Hero Supporting Description</label>
          <textarea
            rows={3}
            value={hero.subtitle}
            onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Animated Flip Words (one per line)
            </label>
            <textarea
              rows={4}
              value={wordsText}
              onChange={(e) => setWordsText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Role Indicators (one per line — add/remove dynamically)
            </label>
            <textarea
              rows={4}
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              placeholder="Full Stack Development"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hero.isAvailable}
              onChange={(e) => setHero({ ...hero, isAvailable: e.target.checked })}
            />
            <span>Show Availability Notice</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hero.enable3DHero}
              onChange={(e) => setHero({ ...hero, enable3DHero: e.target.checked })}
            />
            <span>Enable 3D Hero Scene</span>
          </label>
          <div className="flex items-center gap-2 text-xs">
            <span>3D Speed:</span>
            <input
              type="number"
              step={0.1}
              min={0.2}
              max={2}
              value={hero.hero3DIntensity}
              onChange={(e) =>
                setHero({ ...hero, hero3DIntensity: Number(e.target.value) })
              }
              className="w-20 px-2 py-1 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Primary CTA Label</label>
            <input
              value={hero.primaryCtaLabel}
              onChange={(e) => setHero({ ...hero, primaryCtaLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Primary CTA URL</label>
            <input
              value={hero.primaryCtaUrl}
              onChange={(e) => setHero({ ...hero, primaryCtaUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Secondary CTA Label</label>
            <input
              value={hero.secondaryCtaLabel}
              onChange={(e) => setHero({ ...hero, secondaryCtaLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Secondary CTA URL</label>
            <input
              value={hero.secondaryCtaUrl}
              onChange={(e) => setHero({ ...hero, secondaryCtaUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            developer.js Code Window Snippet
          </label>
          <textarea
            rows={5}
            value={hero.codeSnippet}
            onChange={(e) => setHero({ ...hero, codeSnippet: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
          />
        </div>
      </div>

      {/* About Section CMS */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <h2 className="font-display text-lg font-bold">About Section &amp; Expertise Pillars</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">About Heading</label>
            <input
              value={about.heading}
              onChange={(e) => setAbout({ ...about, heading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Profile Photo URL or Upload
            </label>
            <div className="flex gap-2">
              <input
                value={about.profileImage}
                onChange={(e) => setAbout({ ...about, profileImage: e.target.value })}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadProfile(e, "about")}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Biography</label>
          <textarea
            rows={3}
            value={about.biography}
            onChange={(e) => setAbout({ ...about, biography: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">
            Professional Description
          </label>
          <textarea
            rows={2}
            value={about.description}
            onChange={(e) => setAbout({ ...about, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold">Technical Pillar Title</label>
            <input
              value={about.technicalExpertiseTitle || "Technical Expertise"}
              onChange={(e) =>
                setAbout({ ...about, technicalExpertiseTitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
            <label className="block text-xs font-semibold">
              Technical Expertise Items (one per line)
            </label>
            <textarea
              rows={5}
              value={techPillarsText}
              onChange={(e) => setTechPillarsText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold">Business Pillar Title</label>
            <input
              value={about.businessExpertiseTitle || "Business Development"}
              onChange={(e) =>
                setAbout({ ...about, businessExpertiseTitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
            <label className="block text-xs font-semibold">
              Business Development Items (one per line)
            </label>
            <textarea
              rows={5}
              value={bizPillarsText}
              onChange={(e) => setBizPillarsText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        {/* Editable Statistics Cards */}
        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold">About Statistics Cards</label>
            <button
              type="button"
              onClick={addStat}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add Metric
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(about.stats || []).map((stat, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={stat.value}
                  onChange={(e) => updateStat(idx, "value", e.target.value)}
                  placeholder="13+"
                  className="w-24 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                />
                <input
                  value={stat.label}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                  placeholder="Projects Shipped"
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeStat(idx)}
                  className="p-2 rounded hover:bg-red-500/10 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Editable Floating Technology Badges */}
        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="text-xs font-semibold block">
                Floating Profile Technology Badges
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                First 4 badges float around the portrait corners; additional badges appear neatly below.
              </p>
            </div>
            <button
              type="button"
              onClick={addTechBadge}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add Tech Badge
            </button>
          </div>
          <div className="space-y-2.5">
            {(about.techBadges || []).map((badge, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center shrink-0">
                    {badge.imageUrl ? (
                      <img
                        src={badge.imageUrl}
                        alt={badge.name || "Badge"}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-indigo-600 dark:text-sky-400">
                        {(badge.name || "TX").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <input
                    value={badge.name}
                    onChange={(e) => updateTechBadge(idx, "name", e.target.value)}
                    placeholder="React"
                    className="w-32 sm:w-36 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <input
                    value={badge.imageUrl}
                    onChange={(e) => updateTechBadge(idx, "imageUrl", e.target.value)}
                    placeholder="https://... or upload icon"
                    className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                  <label
                    title="Upload icon"
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadTechBadge(e, idx)}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveTechBadge(idx, -1)}
                    title="Move up"
                    className="p-2 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === (about.techBadges || []).length - 1}
                    onClick={() => moveTechBadge(idx, 1)}
                    title="Move down"
                    className="p-2 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTechBadge(idx)}
                    title="Remove badge"
                    className="p-2 rounded hover:bg-red-500/10 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {(about.techBadges || []).length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No technology badges configured. Click &ldquo;Add Tech Badge&rdquo; to display floating tech cards around the profile image.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveDraft}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700"
        >
          <Save className="w-4 h-4" />
          <span>Save Draft</span>
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          <Send className="w-4 h-4" />
          <span>{saving ? "Publishing..." : "Publish Live"}</span>
        </button>
      </div>
    </form>
  );
}

/* ==================== SOCIAL LINKS & RESUME PANEL ==================== */
export function AdminSocialAndResumePanel({ onNotify, onDataChanged }: Props) {
  const [links, setLinks] = useState<SocialLinkItem[]>([]);
  const [resume, setResume] = useState<ResumeItem | null>(null);
  const [newLink, setNewLink] = useState({
    platform: "",
    label: "",
    url: "",
    icon: "Globe",
  });
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingFormat, setUploadingFormat] = useState("");

  const load = async () => {
    const [sRes, rRes] = await Promise.all([
      api.get<SocialLinkItem[]>("/social-links?all=true"),
      api.get<ResumeItem>("/resume"),
    ]);
    setLinks(sRes.data);
    setResume(rRes.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const addLink = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/social-links", { ...newLink, visible: true, order: links.length + 1 });
      setNewLink({ platform: "", label: "", url: "", icon: "Globe" });
      onNotify("success", "Social link added");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to add link");
    }
  };

  const removeLink = async (id: string) => {
    try {
      await api.delete(`/social-links/${id}`);
      onNotify("success", "Social link removed");
      await load();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleUploadResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    setUploadingFormat(file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "Word document");
    try {
      const fd = new FormData();
      fd.append("resume", file);
      const res = await api.upload<ResumeItem>("/resume/upload", fd);
      setResume(res.data);
      onNotify("success", `${file.name} uploaded`);
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "PDF upload failed");
    } finally {
      setUploadingPdf(false);
      setUploadingFormat("");
      e.target.value = "";
    }
  };

  const saveResumeMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;
    try {
      const res = await api.patch<ResumeItem>("/resume", {
        title: resume.title,
        fileUrl: resume.fileUrl,
        isVisible: resume.isVisible,
        downloadPreference: resume.downloadPreference || "pdf",
      });
      setResume(res.data);
      onNotify("success", "Resume settings updated");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <div className="space-y-8">
      {/* Resume Management */}
      {resume && (
        <form
          onSubmit={saveResumeMeta}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-display text-lg font-bold">Resume &amp; CV Management</h2><p className="mt-1 text-sm text-slate-500">Upload public download formats and choose the visitor experience.</p></div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingPdf ? `Uploading ${uploadingFormat}...` : "Upload PDF / DOCX / DOC"}</span>
              <input
                type="file"
                accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
                onChange={handleUploadResume}
                className="hidden"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={resume.title}
              onChange={(e) => setResume({ ...resume, title: e.target.value })}
              placeholder="Resume Title"
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
            <input
              value={resume.fileUrl}
              onChange={(e) => setResume({ ...resume, fileUrl: e.target.value })}
              placeholder="Resume File URL"
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <label className="block text-sm font-semibold">Visitor download format</label>
            <select value={resume.downloadPreference || "pdf"} onChange={(e) => setResume({ ...resume, downloadPreference: e.target.value as "pdf" | "docx" | "both" })} className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm">
              <option value="pdf">PDF only</option><option value="docx">DOCX only</option><option value="both">PDF + DOCX (visitor choice)</option>
            </select>
            {(["pdf", "docx"] as const).map((format) => {
              const file = resume[format];
              return <div key={format} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-950/70 p-3 text-sm">
                <span><strong>{format.toUpperCase()}:</strong> {file?.fileName || "Not uploaded"}{file?.fileSize ? ` · ${(file.fileSize / 1024 / 1024).toFixed(2)} MB` : ""}</span>
                {file?.url && <span className="flex gap-3"><a className="text-indigo-600 underline" href={file.url} target="_blank" rel="noreferrer">Preview</a><button type="button" className="text-red-600" onClick={async () => { try { const result = await api.delete<ResumeItem>(`/resume/format/${format}`); setResume(result.data); onNotify("success", `${format.toUpperCase()} removed`); await onDataChanged(); } catch (error) { onNotify("error", error instanceof Error ? error.message : "Delete failed"); } }}>Delete</button></span>}
              </div>;
            })}
            {resume.downloadPreference === "pdf" && !resume.pdf && !resume.fileUrl && <p className="text-sm text-amber-600">Upload a PDF before saving PDF only.</p>}
            {resume.downloadPreference === "docx" && !resume.docx && <p className="text-sm text-amber-600">Upload a Word document before saving DOCX only.</p>}
            {resume.downloadPreference === "both" && (!resume.pdf && !resume.fileUrl || !resume.docx) && <p className="text-sm text-amber-600">Upload both a PDF and DOCX before saving both formats.</p>}
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={resume.isVisible}
                onChange={(e) => setResume({ ...resume, isVisible: e.target.checked })}
              />
              <span>Show Resume Download Button Publicly</span>
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
            >
              Save Resume Settings
            </button>
          </div>
        </form>
      )}

      {/* Social Links */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Social Links</h2>

        <form onSubmit={addLink} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            required
            placeholder="Platform (GitHub)"
            value={newLink.platform}
            onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <input
            required
            placeholder="Label"
            value={newLink.label}
            onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <input
            required
            placeholder="https://..."
            value={newLink.url}
            onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {links.map((l) => (
            <div key={l._id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-sm">{l.platform}</div>
                <div className="text-xs text-slate-500 truncate">{l.url}</div>
              </div>
              <button
                type="button"
                onClick={() => removeLink(l._id)}
                className="p-2 rounded hover:bg-red-500/10 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== GLOBAL WEBSITE SETTINGS & PASSWORD ==================== */
export function AdminGlobalSettingsPanel({ onNotify, onDataChanged }: Props) {
  const { settings } = usePortfolio();
  const [form, setForm] = useState<Partial<SiteSettingsData>>({});
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName,
        logoText: settings.logoText,
        logoUrl: settings.logoUrl || "",
        faviconUrl: settings.faviconUrl || "",
        defaultTheme: settings.defaultTheme,
        contactEmail: settings.contactEmail,
        contactLocation: settings.contactLocation,
        footerText: settings.footerText,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
      });
    }
  }, [settings]);

  const saveGlobal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/site-settings", form);
      onNotify("success", "Global website settings updated");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch("/auth/change-password", pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      onNotify("success", "Administrator password updated");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Password update failed");
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveGlobal}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold">Global Site Settings &amp; SEO</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Website Name</label>
            <input
              value={form.siteName || ""}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Navbar Logo Text</label>
            <input
              value={form.logoText || ""}
              onChange={(e) => setForm({ ...form, logoText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail || ""}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contact Location</label>
            <input
              value={form.contactLocation || ""}
              onChange={(e) => setForm({ ...form, contactLocation: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">SEO Page Title</label>
            <input
              value={form.seoTitle || ""}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default Theme</label>
            <select
              value={form.defaultTheme || "dark"}
              onChange={(e) =>
                setForm({ ...form, defaultTheme: e.target.value as "dark" | "light" })
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
          <textarea
            rows={2}
            value={form.seoDescription || ""}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Footer Text</label>
          <input
            value={form.footerText || ""}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Global Settings"}</span>
          </button>
        </div>
      </form>

      {/* Change Admin Password */}
      <form
        onSubmit={changePassword}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-indigo-500" />
          <span>Update Administrator Password</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New Password (min 8 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Change Password
          </button>
        </div>
      </form>
    </div>
  );
}
