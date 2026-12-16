import { useEffect, useState } from "react";
import { Play, Save, Sparkles, Sliders, Smartphone, Upload } from "lucide-react";
import { api } from "@/lib/api";
import {
  usePortfolio,
  type AppearanceConfig,
  type LoadingScreenConfig,
  type ResponsiveSettingsConfig,
} from "@/context/PortfolioContext";

interface Props {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

type SubTab = "loading" | "appearance" | "responsive";

const DEFAULT_LOADING: LoadingScreenConfig = {
  enabled: true,
  displayPolicy: "first-visit",
  logoText: "JAHID",
  logoImageUrl: "",
  brandName: "MD Jahid Hossain",
  welcomeText: "Welcome to My Digital World",
  backgroundColor: "#04060e",
  primaryAccentColor: "#6366f1",
  secondaryAccentColor: "#38bdf8",
  enable3DAnimation: true,
  enableParticles: true,
  animationSpeed: 1,
  animationIntensity: 1,
  showProgressIndicator: true,
  showPercentage: true,
  minDisplayDurationMs: 2100,
  maxLoadingTimeoutMs: 4200,
  exitTransition: "fade-scale",
  mobileQuality: "auto",
  reducedMotionBehavior: "minimal-fade",
};

const DEFAULT_APPEARANCE: AppearanceConfig = {
  defaultTheme: "dark",
  accentColor: "#6366f1",
  secondaryAccentColor: "#38bdf8",
  animationsEnabled: true,
  mobile3DQuality: "auto",
  mobileParticlesEnabled: true,
  glassBlurIntensity: 18,
  reducedMotionFallback: "css-gradient",
};

const DEFAULT_RESPONSIVE: ResponsiveSettingsConfig = {
  mobileMaxWidth: 767,
  tabletMaxWidth: 1023,
  desktopMinWidth: 1024,
  tabletNavMode: "top-compact",
  bottomNavEnabled: true,
  safeAreaPaddingEnabled: true,
  mobileHeroCompact: true,
  touchTargetMinPx: 44,
};

export default function AdminAppearanceLoadingPanel({ onNotify, onDataChanged }: Props) {
  const { openLoadingPreview } = usePortfolio();
  const [subTab, setSubTab] = useState<SubTab>("loading");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [loadingForm, setLoadingForm] = useState<LoadingScreenConfig>(DEFAULT_LOADING);
  const [appearanceForm, setAppearanceForm] = useState<AppearanceConfig>(DEFAULT_APPEARANCE);
  const [responsiveForm, setResponsiveForm] =
    useState<ResponsiveSettingsConfig>(DEFAULT_RESPONSIVE);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get<LoadingScreenConfig>("/loading-screen").catch(() => ({ data: DEFAULT_LOADING })),
      api.get<AppearanceConfig>("/appearance").catch(() => ({ data: DEFAULT_APPEARANCE })),
      api
        .get<ResponsiveSettingsConfig>("/responsive-settings")
        .catch(() => ({ data: DEFAULT_RESPONSIVE })),
    ])
      .then(([lRes, aRes, rRes]) => {
        if (!active) return;
        setLoadingForm({ ...DEFAULT_LOADING, ...lRes.data });
        setAppearanceForm({ ...DEFAULT_APPEARANCE, ...aRes.data });
        setResponsiveForm({ ...DEFAULT_RESPONSIVE, ...rRes.data });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveLoading = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...loadingForm,
        maxLoadingTimeoutMs: Math.max(
          loadingForm.minDisplayDurationMs + 400,
          loadingForm.maxLoadingTimeoutMs
        ),
      };
      const res = await api.patch<LoadingScreenConfig>("/loading-screen", payload);
      setLoadingForm({ ...DEFAULT_LOADING, ...res.data });
      onNotify("success", "Loading screen settings saved");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save loading screen");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadIntroLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      setLoadingForm((prev) => ({ ...prev, logoImageUrl: res.data.url }));
      onNotify("success", "Intro logo uploaded — click Save to publish");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Logo upload failed");
    }
  };

  const handleSaveAppearance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch<AppearanceConfig>("/appearance", appearanceForm);
      setAppearanceForm({ ...DEFAULT_APPEARANCE, ...res.data });
      onNotify("success", "Theme & 3D quality settings saved");
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save appearance");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveResponsive = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch<ResponsiveSettingsConfig>("/responsive-settings", responsiveForm);
      setResponsiveForm({ ...DEFAULT_RESPONSIVE, ...res.data });
      onNotify("success", "Responsive layout preferences saved");
      await onDataChanged();
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to save responsive settings"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 animate-pulse" />
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setSubTab("loading")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            subTab === "loading"
              ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Loading Screen</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("appearance")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            subTab === "appearance"
              ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Theme &amp; 3D Quality</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("responsive")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            subTab === "responsive"
              ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Responsive Preferences</span>
        </button>
      </div>

      {/* LOADING SCREEN */}
      {subTab === "loading" && (
        <form
          onSubmit={handleSaveLoading}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">3D First-Visit Loading Screen</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize the cinematic WebGL intro animation, visit frequency policy, and timing safety caps.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openLoadingPreview(loadingForm)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Live Preview Loading Screen</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={loadingForm.enabled}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, enabled: e.target.checked })
                }
              />
              <span>Enable Loading Screen</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={loadingForm.enable3DAnimation}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, enable3DAnimation: e.target.checked })
                }
              />
              <span>3D Sculpture Animation</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={loadingForm.enableParticles}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, enableParticles: e.target.checked })
                }
              />
              <span>3D Particle Field</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={loadingForm.showProgressIndicator}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    showProgressIndicator: e.target.checked,
                  })
                }
              />
              <span>Progress Indicator Bar</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={loadingForm.showPercentage}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, showPercentage: e.target.checked })
                }
              />
              <span>Show Percentage (%)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Display Policy</label>
              <select
                value={loadingForm.displayPolicy}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    displayPolicy: e.target.value as LoadingScreenConfig["displayPolicy"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="first-visit">First Visit Only (localStorage)</option>
                <option value="every-session">Once Per Browser Session (sessionStorage)</option>
                <option value="every-visit">Every Fresh Page Load</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Exit Transition</label>
              <select
                value={loadingForm.exitTransition}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    exitTransition: e.target.value as LoadingScreenConfig["exitTransition"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="fade-scale">Fade + Subtle Scale</option>
                <option value="curtain-up">Curtain Slide Up</option>
                <option value="dissolve">Smooth Blur Dissolve</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Brand Crest Text / Initials</label>
              <input
                required
                value={loadingForm.logoText}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, logoText: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Logo Image URL (Optional)</label>
              <div className="flex gap-2">
                <input
                  value={loadingForm.logoImageUrl}
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, logoImageUrl: e.target.value })
                  }
                  placeholder="/uploads/... or https://..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadIntroLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Display Name / Headline</label>
              <input
                required
                value={loadingForm.brandName}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, brandName: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Welcome Subtitle</label>
              <input
                required
                value={loadingForm.welcomeText}
                onChange={(e) =>
                  setLoadingForm({ ...loadingForm, welcomeText: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Background Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={
                    loadingForm.backgroundColor.startsWith("#")
                      ? loadingForm.backgroundColor
                      : "#04060e"
                  }
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, backgroundColor: e.target.value })
                  }
                  className="h-9 w-11 rounded border border-slate-200 dark:border-slate-800 cursor-pointer shrink-0"
                />
                <input
                  value={loadingForm.backgroundColor}
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, backgroundColor: e.target.value })
                  }
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Primary Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={
                    loadingForm.primaryAccentColor.startsWith("#")
                      ? loadingForm.primaryAccentColor
                      : "#6366f1"
                  }
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, primaryAccentColor: e.target.value })
                  }
                  className="h-9 w-11 rounded border border-slate-200 dark:border-slate-800 cursor-pointer shrink-0"
                />
                <input
                  value={loadingForm.primaryAccentColor}
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, primaryAccentColor: e.target.value })
                  }
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Glow Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={
                    loadingForm.secondaryAccentColor.startsWith("#")
                      ? loadingForm.secondaryAccentColor
                      : "#38bdf8"
                  }
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, secondaryAccentColor: e.target.value })
                  }
                  className="h-9 w-11 rounded border border-slate-200 dark:border-slate-800 cursor-pointer shrink-0"
                />
                <input
                  value={loadingForm.secondaryAccentColor}
                  onChange={(e) =>
                    setLoadingForm({ ...loadingForm, secondaryAccentColor: e.target.value })
                  }
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Min Display Duration (ms: 500 - 5000)
              </label>
              <input
                type="number"
                min={500}
                max={5000}
                step={100}
                value={loadingForm.minDisplayDurationMs}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    minDisplayDurationMs: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Max Loading Safety Timeout (ms: 1500 - 10000)
              </label>
              <input
                type="number"
                min={1500}
                max={10000}
                step={100}
                value={loadingForm.maxLoadingTimeoutMs}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    maxLoadingTimeoutMs: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Mobile 3D Quality</label>
              <select
                value={loadingForm.mobileQuality}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    mobileQuality: e.target.value as LoadingScreenConfig["mobileQuality"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="auto">Adaptive Auto</option>
                <option value="low">Low (Lightweight CSS Glow)</option>
                <option value="medium">Medium (36 Particles, Capped DPR)</option>
                <option value="high">High (Full 3D)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Animation Speed (0.3 - 2.5)</label>
              <input
                type="number"
                min={0.3}
                max={2.5}
                step={0.1}
                value={loadingForm.animationSpeed}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    animationSpeed: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Animation Intensity (0.2 - 2.0)
              </label>
              <input
                type="number"
                min={0.2}
                max={2}
                step={0.1}
                value={loadingForm.animationIntensity}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    animationIntensity: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Reduced Motion Behavior</label>
              <select
                value={loadingForm.reducedMotionBehavior}
                onChange={(e) =>
                  setLoadingForm({
                    ...loadingForm,
                    reducedMotionBehavior: e.target
                      .value as LoadingScreenConfig["reducedMotionBehavior"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="minimal-fade">Minimal Static Fade</option>
                <option value="skip">Skip Intro Immediately</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLoadingPreview(loadingForm)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 hover:border-indigo-500 transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Preview Draft</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Loading Screen"}</span>
            </button>
          </div>
        </form>
      )}

      {/* THEME & 3D QUALITY */}
      {subTab === "appearance" && (
        <form
          onSubmit={handleSaveAppearance}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold">Theme &amp; Mobile 3D Rendering Quality</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control global 3D particle density, mobile WebGL adaptive quality, and reduced-motion fallbacks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={appearanceForm.animationsEnabled}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    animationsEnabled: e.target.checked,
                  })
                }
              />
              <span>Enable Site-Wide 3D &amp; Motion Animations</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={appearanceForm.mobileParticlesEnabled}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    mobileParticlesEnabled: e.target.checked,
                  })
                }
              />
              <span>Show 3D Particles on Mobile Viewports</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Default Color Theme</label>
              <select
                value={appearanceForm.defaultTheme}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    defaultTheme: e.target.value as "dark" | "light",
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="dark">Dark (Default)</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Mobile 3D Render Quality</label>
              <select
                value={appearanceForm.mobile3DQuality}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    mobile3DQuality: e.target.value as AppearanceConfig["mobile3DQuality"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="auto">Adaptive Auto (Recommended)</option>
                <option value="low">Low (CSS Ambient Gradient Fallback)</option>
                <option value="medium">Medium (Reduced Particles, DPR 1.35)</option>
                <option value="high">High (Full Resolution)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Reduced Motion Fallback</label>
              <select
                value={appearanceForm.reducedMotionFallback}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    reducedMotionFallback: e.target.value as "static" | "css-gradient",
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="css-gradient">Soft CSS Gradient Backdrop</option>
                <option value="static">Minimal Static Surface</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Primary Accent Color</label>
              <input
                value={appearanceForm.accentColor}
                onChange={(e) =>
                  setAppearanceForm({ ...appearanceForm, accentColor: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Accent Color</label>
              <input
                value={appearanceForm.secondaryAccentColor}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    secondaryAccentColor: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Glass Blur Intensity (px)</label>
              <input
                type="number"
                min={0}
                max={32}
                value={appearanceForm.glassBlurIntensity}
                onChange={(e) =>
                  setAppearanceForm({
                    ...appearanceForm,
                    glassBlurIntensity: Number(e.target.value),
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
              <span>{saving ? "Saving..." : "Save Theme & 3D Quality"}</span>
            </button>
          </div>
        </form>
      )}

      {/* RESPONSIVE PREFERENCES */}
      {subTab === "responsive" && (
        <form
          onSubmit={handleSaveResponsive}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold">Responsive Viewport &amp; Touch Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fine-tune mobile, tablet, and desktop breakpoints, safe-area inset spacing, and touch target minimums.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={responsiveForm.bottomNavEnabled}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    bottomNavEnabled: e.target.checked,
                  })
                }
              />
              <span>Allow Mobile Bottom Nav</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={responsiveForm.safeAreaPaddingEnabled}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    safeAreaPaddingEnabled: e.target.checked,
                  })
                }
              />
              <span>iOS / Android Safe-Area Padding</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={responsiveForm.mobileHeroCompact}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    mobileHeroCompact: e.target.checked,
                  })
                }
              />
              <span>Compact Mobile Hero Stage</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Mobile Max Width (px)</label>
              <input
                type="number"
                min={420}
                max={1023}
                value={responsiveForm.mobileMaxWidth}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    mobileMaxWidth: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Tablet Max Width (px)</label>
              <input
                type="number"
                min={600}
                max={1279}
                value={responsiveForm.tabletMaxWidth}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    tabletMaxWidth: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Desktop Min Width (px)</label>
              <input
                type="number"
                min={768}
                max={1440}
                value={responsiveForm.desktopMinWidth}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    desktopMinWidth: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Tablet Navigation Mode</label>
              <select
                value={responsiveForm.tabletNavMode}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    tabletNavMode: e.target.value as ResponsiveSettingsConfig["tabletNavMode"],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="top-compact">Compact Top Bar + Menu</option>
                <option value="top-full">Full Top Links</option>
                <option value="bottom-nav">Bottom Floating Nav Bar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Min Touch Target (px)</label>
              <input
                type="number"
                min={40}
                max={56}
                value={responsiveForm.touchTargetMinPx}
                onChange={(e) =>
                  setResponsiveForm({
                    ...responsiveForm,
                    touchTargetMinPx: Number(e.target.value),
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
              <span>{saving ? "Saving..." : "Save Responsive Settings"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
