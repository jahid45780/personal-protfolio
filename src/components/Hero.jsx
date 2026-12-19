import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Prism from "prismjs";
import "prismjs/components/prism-javascript";
import "../assets/css/tomorrow.css";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Code2,
  Box,
  Briefcase,
  Target,
  Handshake,
  Layers,
  EyeOff,
  MessageSquare,
  LoaderCircle,
} from "lucide-react";
import PortfolioPage from "./PortfolioPage";
import SparklesText from "./ui/sparkles-text";
import { FlipWords } from "./ui/flip-words";
import StrategyHighlightsSection from "./StrategyHighlightsSection";
import ServicesSection from "./ServicesSection";
import TestimonialsSection from "./TestimonialsSection";
import { usePortfolio } from "@/context/PortfolioContext";
import { trackCtaClick, trackProjectView, trackResumeDownload } from "@/lib/tracking";
import { downloadResumeFile } from "@/lib/resumeDownload";

const DEFAULT_WORDS = [
  "Full Stack Developer",
  "Business Development Manager",
  "Digital Strategist",
  "MERN & TypeScript Engineer",
];

const DEFAULT_ROLE_INDICATORS = [
  "Full Stack Development",
  "Business Development",
  "Digital Strategy",
  "Client Relationship Management",
];

const DEFAULT_CODE = `const professionalProfile = {
    name: 'MD Jahid Hossain',
    role: 'Full Stack Developer & Business Development Manager',
    technicalStack: [
        'React', 'Next.js', 'TypeScript', 'Node.js',
        'Express', 'MongoDB', 'PostgreSQL', 'Prisma',
    ],
    businessCapabilities: [
        'Business Development', 'Digital Strategy',
        'Requirement Analysis', 'Client Relations',
    ],
    yearsOfExperience: 4,
    mission: 'Transform business ideas into scalable digital growth'
};`;

const ROLE_ICONS = [Code2, Briefcase, Target, Handshake];

function getSectionVisibilityClass(cfg) {
  if (cfg && cfg.visible === false) return "hidden";
  const desktop = cfg?.showOnDesktop ?? true;
  const mobile = cfg?.showOnMobile ?? true;
  if (!desktop && !mobile) return "hidden";
  if (!desktop && mobile) return "block md:hidden";
  if (desktop && !mobile) return "hidden md:block";
  return "block";
}

function renderActionButton(label, url, variant, resumeFileName, downloadPreference = "pdf", onChooseFormat, onDownload, isDownloading = false, isResumeAction = false) {
  const isExternal = /^https?:\/\//i.test(url) || url.startsWith("mailto:");
  const isPdf = isResumeAction || /\.pdf($|\?)/i.test(url) || url.includes("/resume/download");

  const classes =
    variant === "primary"
      ? "w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 shadow-lg shadow-indigo-500/25 transition-all whitespace-nowrap shrink-0"
      : "w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl font-semibold text-sm border border-slate-300 dark:border-slate-700 bg-white/85 dark:bg-slate-900/75 text-slate-800 dark:text-slate-100 hover:border-indigo-500 transition-all whitespace-nowrap shrink-0";

  const Icon = variant === "primary" ? ArrowRight : MessageSquare;

  if (isPdf) {
    if (downloadPreference === "both") {
      return <button type="button" disabled={isDownloading} className={`${classes} disabled:opacity-70`} onClick={(event) => { event.preventDefault(); event.stopPropagation(); onChooseFormat?.(); }}><span>{isDownloading ? "Downloading…" : label}</span>{isDownloading ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}</button>;
    }
    return (
      <button type="button" disabled={isDownloading} onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          trackCtaClick(label, url);
          trackResumeDownload(resumeFileName || "F_Resume_MD Jahid.pdf");
          onDownload?.(downloadPreference);
        }} className={`${classes} disabled:opacity-70`}>
        <span>{label}</span>
        {isDownloading ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
      </button>
    );
  }

  if (isExternal) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackCtaClick(label, url)}
        className={classes}
      >
        <span>{label}</span>
        <Icon className="w-4 h-4" />
      </a>
    );
  }

  return (
    <Link
      to={url || (variant === "primary" ? "/projects" : "/contact")}
      onClick={() => trackCtaClick(label, url)}
      className={classes}
    >
      <span>{label}</span>
      <Icon className="w-4 h-4" />
    </Link>
  );
}

export default function Hero() {
  const [resumeChoiceOpen, setResumeChoiceOpen] = useState(false);
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const [resumeDownloadError, setResumeDownloadError] = useState("");
  const {
    settings,
    resume,
    projects,
    blogPosts,
    heroRightMode,
    setHeroRightMode,
    previewDraftMode,
    setPreviewDraftMode,
  } = usePortfolio();

  const hero = settings?.hero;
  const branding = settings?.branding;
  const sections = settings?.sections;
  const words = hero?.animatedWords?.length ? hero.animatedWords : DEFAULT_WORDS;
  const roleIndicators = hero?.roleIndicators?.length
    ? hero.roleIndicators
    : DEFAULT_ROLE_INDICATORS;
  const code = hero?.codeSnippet || DEFAULT_CODE;
  const enable3D = hero?.enable3DHero ?? true;

  useEffect(() => {
    if (!enable3D && heroRightMode === "3d") {
      setHeroRightMode("code");
    }
  }, [enable3D, heroRightMode, setHeroRightMode]);

  useEffect(() => {
    if (heroRightMode === "code") {
      Prism.highlightAll();
    }
  }, [code, heroRightMode]);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayedProjects = featuredProjects.length
    ? featuredProjects
    : projects.slice(0, 3);

  const primaryLabel = hero?.primaryCtaLabel || "Explore My Work";
  const configuredPrimaryUrl = hero?.primaryCtaUrl || "/projects";
  const isResumeCta = /resume|cv/i.test(primaryLabel) || /resume|\.pdf|\.docx?/i.test(configuredPrimaryUrl);
  const primaryUrl = isResumeCta && resume?.isVisible !== false ? "/api/v1/resume/download" : configuredPrimaryUrl;
  const secondaryLabel = hero?.secondaryCtaLabel || "Let's Discuss a Project";
  const secondaryUrl = hero?.secondaryCtaUrl || "/contact";

  async function downloadResume(format) {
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
  }

  return (
    <main className="relative z-10 pt-20 sm:pt-24 text-slate-900 dark:text-slate-100">
      {previewDraftMode && (
        <div className="sticky top-20 sm:top-24 z-30 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/50 bg-amber-50/95 dark:bg-amber-950/90 px-4 py-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 shadow-lg backdrop-blur-md">
            <span className="font-medium">
              Draft Preview Active — viewing unpublished site settings before publishing live.
            </span>
            <div className="flex items-center gap-3">
              <Link
                to="/admin"
                className="font-semibold underline hover:text-amber-700 dark:hover:text-white"
              >
                Return to Admin
              </Link>
              <button
                type="button"
                onClick={() => setPreviewDraftMode(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 px-2.5 py-1 text-xs font-semibold hover:bg-amber-200/50 dark:hover:bg-amber-900/60"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Exit Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3D Animated Hero Section — Shares unified Three.js scene with Navbar */}
      <section
        id="home"
        className={`${getSectionVisibilityClass(
          sections?.hero
        )} flex items-center relative px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14`}
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column — Executive Brand & Technical Leadership Hierarchy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 min-w-0 space-y-5 sm:space-y-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
                {branding?.primaryTitle ||
                  hero?.professionalTitle ||
                  "Full Stack Developer & Business Development Manager"}
              </p>
              <div className="text-sm font-medium text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
                <span>
                  {hero?.greeting || "Hello"}, {hero?.headingPrefix || "I'm"}{" "}
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {hero?.profileName || "MD Jahid"}
                  </strong>
                </span>
                {hero?.isAvailable && hero?.availabilityText ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {hero.availabilityText}
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            <h1 className="font-display text-[1.95rem] min-[375px]:text-[2.15rem] sm:text-5xl xl:text-[3.4rem] font-bold leading-[1.1] tracking-tight text-balance">
              <SparklesText
                text={
                  hero?.headline ||
                  "Building Digital Experiences. Empowering Business Growth."
                }
              />
            </h1>

            <div className="inline-flex max-w-full overflow-hidden items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 shadow-sm">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-sky-400 shrink-0" />
              <FlipWords
                className="text-sm min-[375px]:text-base sm:text-lg text-indigo-600 dark:text-sky-400 font-semibold truncate"
                words={words}
              />
            </div>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {hero?.subtitle ||
                "I'm MD Jahid, a Full Stack Developer and Business Development Manager passionate about transforming business ideas into scalable digital solutions. I combine technical expertise with strategic business thinking to build impactful products, develop client relationships, and create opportunities for sustainable growth."}
            </p>

            {/* Professional Role Indicators */}
            {roleIndicators.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {roleIndicators.map((indicator, idx) => {
                  const Icon = ROLE_ICONS[idx % ROLE_ICONS.length];
                  return (
                    <div
                      key={`${indicator}-${idx}`}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-white/70 dark:bg-slate-900/55 backdrop-blur-sm"
                    >
                      <Icon className="w-4 h-4 text-indigo-600 dark:text-sky-400 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                        {indicator}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              {renderActionButton(primaryLabel, primaryUrl, "primary", "MD-Jahid-Hossain-Resume.pdf", resume?.downloadPreference || "pdf", () => setResumeChoiceOpen(true), downloadResume, resumeDownloading, isResumeCta)}
              {renderActionButton(secondaryLabel, secondaryUrl, "secondary", resume?.fileName)}
            </div>
            {resumeDownloadError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{resumeDownloadError}</p>}
          </motion.div>

          {/* Right Column - Unobstructed 3D Focal Stage or developer.js Code Window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6 min-w-0 space-y-3"
          >
            {enable3D && (
              <div className="flex items-center justify-end gap-1.5">
                <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setHeroRightMode("3d")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      heroRightMode === "3d"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroRightMode("code")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      heroRightMode === "code"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>developer.js</span>
                  </button>
                </div>
              </div>
            )}

            {heroRightMode === "3d" && enable3D ? (
              <div
                aria-label="Interactive 3D focal viewport"
                className="relative h-[230px] sm:h-[340px] lg:h-[430px] rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-transparent pointer-events-none flex items-end justify-between p-3.5 sm:p-4"
              >
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-950/60 px-2.5 py-1 rounded-md border border-slate-200/60 dark:border-slate-800/60">
                  Interactive 3D · Move cursor
                </span>
                {branding?.tagline ? (
                  <span className="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-950/60 px-2.5 py-1 rounded-md border border-slate-200/60 dark:border-slate-800/60">
                    {branding.tagline}
                  </span>
                ) : null}
              </div>
            ) : (
              <div className="gradient-border shadow-xl">
                <div className="code-window bg-[#091121]">
                  <div className="window-header">
                    <div className="window-dot bg-red-500" />
                    <div className="window-dot bg-yellow-500" />
                    <div className="window-dot bg-green-500" />
                    <span className="ml-2 text-xs text-slate-400 font-mono">
                      developer.js
                    </span>
                  </div>
                  <pre className="language-javascript">
                    <code className="language-javascript">{code}</code>
                  </pre>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {resumeChoiceOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4" role="dialog" aria-modal="true" aria-label="Choose resume format" onClick={(event) => { event.preventDefault(); setResumeChoiceOpen(false); }}>
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl" onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}>
            <h2 className="font-display text-lg font-bold">Choose a resume format</h2>
            <p className="mt-1 text-sm text-slate-500">Download the version that works best for you.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" disabled={resumeDownloading} onClick={() => { setResumeChoiceOpen(false); trackResumeDownload("MD-Jahid-Hossain-Resume.pdf"); downloadResume("pdf"); }} className="rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white disabled:opacity-70">{resumeDownloading ? "Downloading…" : "PDF"}</button>
              <button type="button" disabled={resumeDownloading} onClick={() => { setResumeChoiceOpen(false); trackResumeDownload("MD-Jahid-Hossain-Resume.docx"); downloadResume("docx"); }} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-3 text-center text-sm font-semibold disabled:opacity-70">{resumeDownloading ? "Downloading…" : "DOCX"}</button>
            </div>
          </div>
        </div>
      )}

      {/* About Section & 3D Profile Showcase */}
      <div className={getSectionVisibilityClass(sections?.about)}>
        <PortfolioPage />
      </div>

      {/* Technology Meets Business Strategy Highlights */}
      <div id="strategy" className={getSectionVisibilityClass(sections?.strategyHighlights)}>
        <StrategyHighlightsSection />
      </div>

      {/* Featured Projects Strip */}
      {displayedProjects.length > 0 && (
        <section
          id="projects"
          className={`${getSectionVisibilityClass(
            sections?.featuredProjects
          )} cms-section-compact px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-8">
            <div>
              <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
                Selected Work
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Featured Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <span>View all {projects.length} projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedProjects.map((project) => (
              <motion.article
                key={project._id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-sky-500/20 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {project.title}
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-indigo-600 dark:text-sky-400 capitalize">
                      {project.type} · {(project.tags || []).slice(0, 3).join(" / ")}
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {project.description}
                    </p>
                    {project.businessValue ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 pt-1">
                        {project.businessValue}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    {project.links?.demo ? (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackProjectView(project.title, project.type)}
                        className="text-indigo-600 dark:text-sky-400 hover:underline"
                      >
                        Live Demo
                      </a>
                    ) : null}
                    {project.links?.github ? (
                      <a
                        href={project.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Source Code
                      </a>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* Services & Business Capabilities */}
      <div id="services" className={getSectionVisibilityClass(sections?.services)}>
        <ServicesSection />
      </div>

      {/* Client & Team Testimonials */}
      <div id="testimonials" className={getSectionVisibilityClass(sections?.testimonials)}>
        <TestimonialsSection />
      </div>

      {/* Latest Blog & Media Posts */}
      {blogPosts.length > 0 && (
        <section
          id="blog"
          className={`${getSectionVisibilityClass(
            sections?.latestBlog
          )} cms-section-compact px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-8">
            <div>
              <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
                Engineering, Media &amp; Strategy Notes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Latest Stories &amp; Insights
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
            >
              <span>Explore all posts</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blogPosts.slice(0, 2).map((post) => {
              const formatLabel =
                post.contentType === "video"
                  ? "Watch video"
                  : post.contentType === "photo"
                    ? "View gallery"
                    : "Read article";
              const metaLabel =
                post.contentType === "video"
                  ? post.video?.duration || "Video"
                  : post.contentType === "photo"
                    ? `${post.galleryImages?.length || 1} photos`
                    : post.readTime || "4 min read";

              return (
                <Link
                  key={post._id}
                  to={`/blog/${post.slug}`}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-6 hover:border-indigo-500/60 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{metaLabel}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-sky-400 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-sky-400">
                    {formatLabel} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
