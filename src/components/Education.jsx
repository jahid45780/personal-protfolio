import { motion } from "framer-motion";
import EducationLoader from "./ui/EducationLoader";
import { GraduationCap, Award, Calendar, Building2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

const EducationSection = () => {
  const { education, loading } = usePortfolio();

  return (
    <main className="cms-page-main text-slate-900 dark:text-white">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-8 sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-sky-400">
            Academic Background
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Education
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Computer engineering foundations and academic milestones.
          </p>
        </div>

        {loading && education.length === 0 ? (
          <div className="space-y-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {education.map((edu, index) => (
              <motion.article
                key={edu._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/65 p-6 sm:p-8 hover:border-indigo-500/60 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                          {edu.degree}
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 flex items-center gap-2 mt-0.5">
                          <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span>{edu.school}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {edu.period ? (
                    <div className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{edu.period}</span>
                    </div>
                  ) : null}
                </div>

                {Array.isArray(edu.achievements) && edu.achievements.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {edu.achievements.map((achievement, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{achievement}</span>
                      </span>
                    ))}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        )}
      </section>
      <div className="mt-6">
        <EducationLoader />
      </div>
    </main>
  );
};

export default EducationSection;
