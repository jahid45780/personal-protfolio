import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Code2,
  Activity,
  Cpu,
  Layers,
  Network,
  Binary,
  MapPin,
  CheckCircle2,
  Award,
  TrendingUp,
  Briefcase,
  ExternalLink,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

function resolveExpIcon(name) {
  switch (name) {
    case "Code2":
      return Code2;
    case "Activity":
      return Activity;
    case "Cpu":
      return Cpu;
    case "Layers":
      return Layers;
    case "Binary":
      return Binary;
    case "Briefcase":
      return Briefcase;
    default:
      return Network;
  }
}

function formatRoleCategory(cat) {
  if (cat === "technical") return "Technical Engineering";
  if (cat === "business") return "Business Development";
  if (cat === "hybrid") return "Tech & Business Leadership";
  return "";
}

const ExperienceCard = ({
  title,
  company,
  websiteUrl,
  linkLabel,
  employmentType,
  startDate,
  endDate,
  period,
  location,
  roleCategory,
  description,
  responsibilities,
  achievements,
  technologies,
  businessImpact,
  icon,
}) => {
  const Icon = resolveExpIcon(icon);
  const dateDisplay =
    startDate || endDate
      ? `${startDate || ""}${startDate && endDate ? " - " : ""}${endDate || ""}`
      : period || "";
  const categoryLabel = formatRoleCategory(roleCategory);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/65 p-5 sm:p-7 flex flex-col justify-between gap-4 hover:border-indigo-500/60 transition-colors"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            {categoryLabel ? (
              <span className="text-xs font-semibold text-indigo-600 dark:text-sky-400">
                {categoryLabel}
              </span>
            ) : null}
          </div>
          {(dateDisplay || employmentType) && (
            <div className="text-left sm:text-right">
              {dateDisplay ? (
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 block">
                  {dateDisplay}
                </span>
              ) : null}
              {employmentType ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {employmentType}
                </span>
              ) : null}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-indigo-600 dark:text-sky-400 font-medium mt-1">
            <span>{company}</span>
            {location ? (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-normal">
                <span aria-hidden="true">·</span>
                <MapPin className="w-3.5 h-3.5" />
                {location}
              </span>
            ) : null}
            {websiteUrl ? (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
              >
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span>{linkLabel || "Visit Company Website"}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>

        {Array.isArray(responsibilities) && responsibilities.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Key Responsibilities
            </h3>
            <ul className="space-y-2">
              {responsibilities.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(achievements) && achievements.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Key Achievements
            </h3>
            <ul className="space-y-2">
              {achievements.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                >
                  <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {businessImpact ? (
          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/60 dark:border-indigo-800/40 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-sky-400">
              <TrendingUp className="w-4 h-4" />
              <span>Business Impact</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {businessImpact}
            </p>
          </div>
        ) : null}

        {Array.isArray(technologies) && technologies.length > 0 && (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
            Core Technologies: {technologies.join(" · ")}
          </p>
        )}
      </div>
    </motion.article>
  );
};

const ExperienceSection = () => {
  const { experiences, settings, loading } = usePortfolio();
  const companyCfg = settings?.company;

  const displayedExperiences = useMemo(() => {
    const cfgName = (companyCfg?.companyName || "DARKVENCE").trim().toLowerCase();
    const companyEnabled = (companyCfg?.enabled ?? true) && (companyCfg?.showInExperience ?? true);

    return experiences
      .filter((exp) => {
        const expCo = (exp.company || "").trim().toLowerCase();
        const isPrimaryCompany = expCo === "darkvence" || (cfgName && expCo === cfgName);
        if (isPrimaryCompany && !companyEnabled) {
          return false;
        }
        return true;
      })
      .map((exp) => {
        const expCo = (exp.company || "").trim().toLowerCase();
        const isPrimaryCompany = expCo === "darkvence" || (cfgName && expCo === cfgName);
        if (!isPrimaryCompany) {
          return { ...exp, linkLabel: companyCfg?.linkLabel || "Visit Company Website" };
        }
        const hasItemDates = Boolean(exp.startDate || exp.endDate || exp.period);
        return {
          ...exp,
          title: exp.title || companyCfg?.jobTitle || "Business Development Manager",
          company: companyCfg?.companyName || exp.company,
          websiteUrl: exp.websiteUrl || companyCfg?.websiteUrl || "https://darkvence.com",
          period: hasItemDates ? exp.period : companyCfg?.employmentDates || "",
          linkLabel: companyCfg?.linkLabel || "Visit Company Website",
        };
      });
  }, [experiences, companyCfg]);

  return (
    <main className="cms-page-main text-slate-900 dark:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-8 sm:mb-10">
          <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
            Career History
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Professional Journey
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Combining full-stack technical coordination, client discovery, and strategic business development.
          </p>
        </div>

        {loading && experiences.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : displayedExperiences.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            No work experience entries published yet.
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              displayedExperiences.length === 1
                ? "max-w-3xl mx-auto grid-cols-1"
                : displayedExperiences.length === 2
                ? "max-w-5xl mx-auto grid-cols-1 md:grid-cols-2"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {displayedExperiences.map((exp) => (
              <ExperienceCard key={exp._id} {...exp} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default ExperienceSection;
