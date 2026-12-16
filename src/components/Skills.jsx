import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import IconCloudDemo from "./globe";
import {
  Code2,
  Paintbrush,
  Database,
  Layout,
  Cpu,
  Cloud,
  TrendingUp,
  Target,
  MessageSquare,
  FileCheck,
  Layers,
  Briefcase,
  Lightbulb,
  Handshake,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

function resolveCategoryIcon(iconName) {
  switch (iconName) {
    case "Database":
      return Database;
    case "Layout":
      return Layout;
    case "Cloud":
      return Cloud;
    case "Cpu":
      return Cpu;
    case "Paintbrush":
      return Paintbrush;
    case "TrendingUp":
      return TrendingUp;
    case "Target":
      return Target;
    case "MessageSquare":
      return MessageSquare;
    case "FileCheck":
      return FileCheck;
    case "Layers":
      return Layers;
    case "Briefcase":
      return Briefcase;
    case "Lightbulb":
      return Lightbulb;
    case "Handshake":
      return Handshake;
    default:
      return Code2;
  }
}

function groupByCategory(list) {
  const map = new Map();
  for (const s of list) {
    if (!map.has(s.category)) {
      map.set(s.category, {
        title: s.category,
        group: s.group || "technical",
        iconName: s.icon || "Code2",
        color: s.color || "text-indigo-500",
        skills: [],
      });
    }
    map.get(s.category).skills.push(s);
  }
  return Array.from(map.values());
}

const SkillCard = ({ icon: Icon, title, skills, color, isBusiness }) => (
  <Card className="h-full bg-white/85 dark:bg-slate-900/65 border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-all duration-300">
    <CardContent className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isBusiness ? "bg-amber-500/12" : "bg-indigo-500/10"
          }`}
        >
          <Icon className={`w-5 h-5 ${color || (isBusiness ? "text-amber-500" : "text-indigo-500")}`} />
        </div>
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h3>
      </div>

      <div className="space-y-3.5">
        {skills.map((skill) => (
          <div key={skill._id || skill.name} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {skill.name}
              </span>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {skill.level ?? 85}%
              </span>
            </div>
            {skill.description ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                {skill.description}
              </p>
            ) : null}
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{
                  width: `${Math.min(100, Math.max(0, skill.level ?? 85))}%`,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full ${
                  isBusiness
                    ? "bg-gradient-to-r from-amber-500 to-indigo-500"
                    : "bg-gradient-to-r from-indigo-500 to-sky-400"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

const SkillsSection = () => {
  const { skills, loading } = usePortfolio();
  const [activeGroup, setActiveGroup] = useState("all");

  const { technicalCategories, businessCategories } = useMemo(() => {
    const tech = skills.filter((s) => (s.group || "technical") === "technical");
    const biz = skills.filter((s) => s.group === "business");
    return {
      technicalCategories: groupByCategory(tech),
      businessCategories: groupByCategory(biz),
    };
  }, [skills]);

  return (
    <main className="cms-page-main text-slate-900 dark:text-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-3xl mx-auto space-y-3"
        >
          <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
            Dual-Discipline Capabilities
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Technical &amp; Business Skills
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Full-stack software engineering across JavaScript, TypeScript, React, Next.js, Node.js, MongoDB, and PostgreSQL paired with business strategy and client management.
          </p>
        </motion.div>

        <div className="flex justify-center items-center">
          <IconCloudDemo />
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center">
          <div className="w-full sm:w-auto inline-flex flex-wrap justify-center items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
            {[
              { id: "all", label: "All Capabilities" },
              { id: "technical", label: "Technical Skills" },
              { id: "business", label: "Business & Management Skills" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGroup(tab.id)}
                className={`min-h-[40px] px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center ${
                  activeGroup === tab.id
                    ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading && skills.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            {(activeGroup === "all" || activeGroup === "technical") &&
              technicalCategories.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Technical Skills
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Frontend frameworks, backend APIs, relational &amp; NoSQL databases, and developer tooling
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {technicalCategories.map((category, index) => (
                      <motion.div
                        key={`tech-${category.title}`}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <SkillCard
                          icon={resolveCategoryIcon(category.iconName)}
                          title={category.title}
                          skills={category.skills}
                          color={category.color}
                          isBusiness={false}
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

            {(activeGroup === "all" || activeGroup === "business") &&
              businessCategories.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Business &amp; Management Skills
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Strategic planning, client communication, requirement discovery, and relationship growth
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {businessCategories.map((category, index) => (
                      <motion.div
                        key={`biz-${category.title}`}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <SkillCard
                          icon={resolveCategoryIcon(category.iconName)}
                          title={category.title}
                          skills={category.skills}
                          color={category.color}
                          isBusiness={true}
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </section>
    </main>
  );
};

export default SkillsSection;
