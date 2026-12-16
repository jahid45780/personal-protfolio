import { Shield, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useNavigationMode } from "@/lib/useNavigationMode";

export default function CookieConsentBanner() {
  const {
    integrations,
    consentDecision,
    consentModalOpen,
    acceptAnalyticsConsent,
    declineAnalyticsConsent,
    closeConsentModal,
  } = usePortfolio();
  const { showBottomNav } = useNavigationMode();

  if (!integrations) return null;

  const anyIntegrationEnabled =
    integrations.facebookPixel?.enabled || integrations.googleTagManager?.enabled;
  const needsBanner =
    anyIntegrationEnabled &&
    integrations.consent?.requireConsent &&
    consentDecision === null;

  const visible = needsBanner || consentModalOpen;
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label={integrations.consent?.bannerTitle || "Privacy Preferences"}
      className={`fixed right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b1020]/95 backdrop-blur-md shadow-2xl p-5 text-slate-900 dark:text-slate-100 ${
        showBottomNav ? "bottom-24 sm:bottom-24" : "bottom-4"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <h2 className="font-display text-sm font-bold">
            {integrations.consent?.bannerTitle || "Privacy & Analytics Preferences"}
          </h2>
        </div>
        {consentModalOpen && (
          <button
            type="button"
            onClick={closeConsentModal}
            aria-label="Close privacy preferences"
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {integrations.consent?.bannerMessage}
      </p>

      {consentDecision !== null && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Current status:{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {consentDecision === "accepted" ? "Analytics Enabled" : "Essential Only"}
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={declineAnalyticsConsent}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          {integrations.consent?.declineLabel || "Essential Only"}
        </button>
        <button
          type="button"
          onClick={acceptAnalyticsConsent}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap"
        >
          {integrations.consent?.acceptLabel || "Accept Analytics"}
        </button>
      </div>
    </div>
  );
}
