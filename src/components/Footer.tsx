import { useState } from "react";
import { Link } from "react-router-dom";
import { Github, Linkedin, Facebook, Mail, Globe, ArrowUpRight, Lock, Shield, Building2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useNavigationMode } from "@/lib/useNavigationMode";
import { trackResumeDownload } from "@/lib/tracking";
import { downloadResumeFile, type ResumeFormat } from "@/lib/resumeDownload";

function resolveSocialIcon(iconName: string) {
  switch (iconName) {
    case "Github":
      return Github;
    case "Linkedin":
      return Linkedin;
    case "Facebook":
      return Facebook;
    case "Mail":
      return Mail;
    default:
      return Globe;
  }
}

export default function Footer() {
  const { settings, navbar, socialLinks, resume, integrations, openConsentModal } = usePortfolio();
  const { showBottomNav } = useNavigationMode();
  const [resumeChoiceOpen, setResumeChoiceOpen] = useState(false);
  const [resumeDownloadError, setResumeDownloadError] = useState("");
  const [resumeDownloading, setResumeDownloading] = useState(false);

  const downloadResume = async (format: ResumeFormat) => {
    if (resumeDownloading) return;
    setResumeDownloading(true);
    setResumeDownloadError("");
    trackResumeDownload(`MD-Jahid-Hossain-Resume.${format}`);
    try {
      await downloadResumeFile(format);
    } catch (error) {
      setResumeDownloadError(error instanceof Error ? error.message : "Resume download failed. Please try again.");
    } finally {
      setResumeDownloading(false);
    }
  };

  const footerCfg = settings?.footer || {
    isVisible: true,
    showAdminPortalLink: true,
    adminPortalLabel: "Admin Portal",
    adminPortalPosition: "right" as const,
  };

  if (footerCfg.isVisible === false) {
    return null;
  }

  const navLinks = (navbar?.links || []).filter((l) => l.enabled !== false && !l.isExternal);
  const showConsentControl =
    Boolean(integrations?.facebookPixel?.enabled) ||
    Boolean(integrations?.googleTagManager?.enabled);

  const adminPortalElement = footerCfg.showAdminPortalLink !== false && (
    <Link
      to="/admin/login"
      className="relative z-10 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-sky-400 hover:border-indigo-400/50 transition-colors whitespace-nowrap"
    >
      <Lock className="w-3.5 h-3.5" />
      <span>{footerCfg.adminPortalLabel || "Admin Portal"}</span>
    </Link>
  );

  const company = settings?.company;
  const showCompanyInFooter =
    (company?.enabled ?? true) && (company?.showInFooter ?? true) && Boolean(company?.websiteUrl || company?.companyName);

  return (
    <footer
      className={`relative z-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#060810]/75 backdrop-blur-sm ${
        showBottomNav ? "pb-24 sm:pb-24" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="space-y-3 min-w-0">
            <Link
              to="/"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {settings?.siteName || "Jahid Hossain"}
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              {settings?.footerText ||
                "Built by MD Jahid Hossain · Full-Stack Developer & Backend Engineer"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 break-words">
              {settings?.contactLocation || "Dhaka, Bangladesh"} ·{" "}
              <a
                href={`mailto:${settings?.contactEmail || "mdjahidhossain22233@gmail.com"}`}
                className="break-all sm:break-normal underline-offset-2 hover:underline"
              >
                {settings?.contactEmail || "mdjahidhossain22233@gmail.com"}
              </a>
            </p>
          </div>

          <div className="space-y-3 min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Navigation
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
              {navLinks.length > 0 ? (
                navLinks.map((item) => (
                  <Link
                    key={item.id}
                    to={item.href.startsWith("#") ? "/" : item.href}
                    className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))
              ) : (
                <>
                  <Link to="/" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Home
                  </Link>
                  <Link to="/projects" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Projects
                  </Link>
                  <Link to="/skills" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Skills
                  </Link>
                  <Link to="/experience" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Experience
                  </Link>
                  <Link to="/education" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Education
                  </Link>
                  <Link to="/blog" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Blog
                  </Link>
                  <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-sky-400 transition-colors">
                    Contact
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3 min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Connect
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialLinks.map((item) => {
                const Icon = resolveSocialIcon(item.icon);
                return (
                  <a
                    key={item._id}
                    href={item.url}
                    target={item.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-sky-400 hover:border-indigo-400/60 flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
            {resume?.isVisible && (resume?.fileUrl || resume?.pdf || resume?.docx) && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={resumeDownloading}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const preference = resume.downloadPreference || "pdf";
                    if (preference === "both") {
                      setResumeChoiceOpen((open) => !open);
                      return;
                    }
                    void downloadResume(preference);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-sky-400 hover:underline disabled:opacity-70"
                >
                <span>{resumeDownloading ? "Downloading…" : "Download Resume PDF"}</span>
                <ArrowUpRight className="w-4 h-4" />
                </button>
                {resumeChoiceOpen && resume.downloadPreference === "both" && (
                  <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Choose resume format">
                    <button type="button" disabled={resumeDownloading} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); void downloadResume("pdf"); }} className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-sky-400 hover:underline disabled:opacity-70">PDF</button>
                    <button type="button" disabled={resumeDownloading} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); void downloadResume("docx"); }} className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-sky-400 hover:underline disabled:opacity-70">DOCX</button>
                    <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); }} className="px-2 py-1 text-xs text-slate-500">Cancel</button>
                  </div>
                )}
                {resumeDownloadError && <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">{resumeDownloadError}</p>}
              </div>
            )}
            {showCompanyInFooter && (
              <div className="pt-1 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-400 shrink-0" />
                  <span>
                    {company?.jobTitle || "Business Development Manager"} at{" "}
                    {company?.companyName || "DARKVENCE"}
                  </span>
                </span>
                {company?.websiteUrl ? (
                  <a
                    href={company.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
                  >
                    <span>{company?.linkLabel || "Visit Company Website"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Utility Row with configurable Admin Portal Link + Cookie Preferences */}
        <div className="mt-7 pt-5 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            {footerCfg.adminPortalPosition === "left" ? adminPortalElement : null}
            <span>
              © {new Date().getFullYear()} {settings?.siteName || "Jahid Hossain"}. All rights reserved.
            </span>
          </div>

          {footerCfg.adminPortalPosition === "center" ? adminPortalElement : null}

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3">
            {showConsentControl && (
              <button
                type="button"
                onClick={openConsentModal}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 dark:hover:text-sky-400 transition-colors"
              >
                <Shield className="w-3 h-3" />
                <span>Privacy &amp; Cookies</span>
              </button>
            )}
            {footerCfg.adminPortalPosition !== "left" &&
            footerCfg.adminPortalPosition !== "center"
              ? adminPortalElement
              : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
