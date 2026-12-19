import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Briefcase, Building2, Check, Code2, ExternalLink, FileDown } from "lucide-react";
import ProfileShowcase3D from "./ProfileShowcase3D";
import AboutBackground from "./AboutBackground";
import AnimatedStatCard from "./AnimatedStatCard";
import { usePortfolio } from "@/context/PortfolioContext";
import { trackResumeDownload } from "@/lib/tracking";
import { downloadResumeFile } from "@/lib/resumeDownload";

const DEFAULT_STATS = [
  { label: "Projects Shipped", value: "13+" },
  { label: "Years Experience", value: "4+" },
  { label: "Core Technologies", value: "20+" },
  { label: "Client Satisfaction", value: "100%" },
];

const DEFAULT_TECH_EXPERTISE = [
  "Full Stack Web Development",
  "Backend Architecture",
  "API Development",
  "Database Management",
  "SaaS & Business Applications",
  "UI/UX Implementation",
];

const DEFAULT_BUSINESS_EXPERTISE = [
  "Business Growth Strategy",
  "Client Communication",
  "Lead Generation",
  "Business Opportunity Identification",
  "Project Planning",
  "Client Relationship Management",
];

const AboutMe = () => {
  const { settings, resume } = usePortfolio();
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const [resumeDownloadError, setResumeDownloadError] = useState("");
  const [resumeChoiceOpen, setResumeChoiceOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const about = settings?.about;
  const company = settings?.company;
  const animationsEnabled = settings?.animationsEnabled ?? true;
  const shouldAnimate = animationsEnabled && !prefersReducedMotion;

  const stats =
    about?.stats && about.stats.length > 0 ? about.stats : DEFAULT_STATS;
  const technicalExpertise =
    about?.technicalExpertise && about.technicalExpertise.length > 0
      ? about.technicalExpertise
      : DEFAULT_TECH_EXPERTISE;
  const businessExpertise =
    about?.businessExpertise && about.businessExpertise.length > 0
      ? about.businessExpertise
      : DEFAULT_BUSINESS_EXPERTISE;

  const downloadPreference = resume?.downloadPreference || "pdf";
  const downloadResume = async (format) => {
    if (resumeDownloading) return;
    setResumeDownloading(true);
    setResumeDownloadError("");
    try {
      await downloadResumeFile(format);
    } catch (error) {
      setResumeDownloadError(error instanceof Error ? error.message : "Resume download failed. Please try again.");
    } finally {
      setResumeDownloading(false);
    }
  };

  const showCompanyInAbout =
    (company?.enabled ?? true) && (company?.showInAbout ?? true);
  const companyName = company?.companyName || "DARKVENCE";
  const companyJobTitle = company?.jobTitle || "Business Development Manager";
  const companyWebsite = company?.websiteUrl || "https://darkvence.com";
  const companyLinkLabel = company?.linkLabel || "Visit Company Website";
  const companyDescription =
    company?.description ||
    "Working at the intersection of technology and business growth, helping connect digital solutions with business opportunities through strategic planning, client communication, and technology-driven solutions.";

  return (
    <section
      id="about"
      className="about-section cms-section relative overflow-hidden bg-white/95 dark:bg-transparent px-4 sm:px-6 lg:px-8 border-y border-slate-200/60 dark:border-slate-800/40"
    >
      {/* Shared Hero/Navbar Animated Grid, Gradient Orbs & Floating Light Particles */}
      <AboutBackground />

      <div className="relative z-10 max-w-7xl mx-auto space-y-8 lg:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column — Editorial Copy, Company Affiliation, Animated KPI Cards & Resume CTA */}
          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 22 } : false}
            whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-indigo-600 dark:text-sky-400">
                About Me
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.55rem] font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                {about?.heading || "Where Full Stack Engineering Meets Business Strategy"}
              </h2>
            </div>

            <div className="space-y-3.5 max-w-2xl">
              <p className="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-200">
                {about?.biography ||
                  "I’m MD Jahid, a Full Stack Developer and Business Development Manager who bridges scalable software engineering with strategic business growth."}
              </p>

              {about?.description ? (
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  {about.description}
                </p>
              ) : null}
            </div>

            {/* DARKVENCE Professional Company Affiliation */}
            {showCompanyInAbout && (
              <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/25 bg-indigo-50/55 dark:bg-slate-900/70 backdrop-blur-md p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600/12 border border-indigo-500/20 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {companyJobTitle} at {companyName}
                      </h3>
                      {company?.employmentDates ? (
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {company.employmentDates}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {companyWebsite && (
                    <a
                      href={companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-sky-300 bg-white/90 dark:bg-slate-800/90 border border-indigo-200 dark:border-slate-700 hover:border-indigo-500 transition-colors whitespace-nowrap"
                    >
                      <span>{companyLinkLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                {companyDescription ? (
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {companyDescription}
                  </p>
                ) : null}
              </div>
            )}

            {/* Animated Quantitative Statistics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 pt-1">
              {stats.map((stat, idx) => (
                <AnimatedStatCard
                  key={`${stat.label}-${idx}`}
                  label={stat.label}
                  value={stat.value}
                  index={idx}
                  animationsEnabled={animationsEnabled}
                />
              ))}
            </div>

            {/* Modern Download Resume Button */}
            {(resume?.isVisible ?? true) && (
              <div className="pt-1">
                <motion.button
                  type="button"
                  disabled={resumeDownloading}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (downloadPreference === "both") {
                      setResumeChoiceOpen(true);
                      return;
                    }
                    trackResumeDownload(`MD-Jahid-Hossain-Resume.${downloadPreference}`);
                    downloadResume(downloadPreference);
                  }}
                  whileHover={shouldAnimate ? { y: -2, scale: 1.015 } : undefined}
                  whileTap={shouldAnimate ? { scale: 0.985 } : undefined}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 hover:from-indigo-500 hover:via-violet-500 hover:to-sky-400 shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-200 whitespace-nowrap"
                >
                  <FileDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                  <span>{resumeDownloading ? "Downloading…" : about?.cvLabel || "Download Resume"}</span>
                  <ArrowUpRight className="w-4 h-4 opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
                {resumeChoiceOpen && downloadPreference === "both" && (
                  <div className="mt-3 flex gap-3" role="group" aria-label="Choose resume format">
                    <button type="button" disabled={resumeDownloading} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); trackResumeDownload("MD-Jahid-Hossain-Resume.pdf"); downloadResume("pdf"); }} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">PDF</button>
                    <button type="button" disabled={resumeDownloading} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); trackResumeDownload("MD-Jahid-Hossain-Resume.docx"); downloadResume("docx"); }} className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold disabled:opacity-70">DOCX</button>
                    <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setResumeChoiceOpen(false); }} className="rounded-lg px-3 py-2 text-sm">Cancel</button>
                  </div>
                )}
                {resumeDownloadError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{resumeDownloadError}</p>}
              </div>
            )}
          </motion.div>

          {/* Right Column — Large 3D Floating Portrait & Dynamic Tech Badges */}
          <motion.div
            initial={shouldAnimate ? { opacity: 0, scale: 0.94, y: 16 } : false}
            whileInView={shouldAnimate ? { opacity: 1, scale: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.65,
              delay: 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <ProfileShowcase3D
              profileImage={about?.profileImage}
              profileName={settings?.hero?.profileName || "MD Jahid Hossain"}
              techBadges={about?.techBadges}
              animationsEnabled={animationsEnabled}
            />
          </motion.div>
        </div>

        {/* Dual Pillars: Technical Expertise & Business Development */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 16 } : false}
            whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-900/60 backdrop-blur-md p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/12 border border-indigo-500/20 text-indigo-600 dark:text-sky-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {about?.technicalExpertiseTitle || "Technical Expertise"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Full-stack engineering &amp; scalable system delivery
                </p>
              </div>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {technicalExpertise.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <Check className="w-4 h-4 text-indigo-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 16 } : false}
            whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-900/60 backdrop-blur-md p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/12 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {about?.businessExpertiseTitle || "Business Development"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Client partnerships, strategy &amp; commercial growth
                </p>
              </div>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {businessExpertise.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
