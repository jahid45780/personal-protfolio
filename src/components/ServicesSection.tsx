import { motion } from "framer-motion";
import { Layers, Server, Sparkles, Code2, Cpu, Shield, Check, Briefcase } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

function resolveServiceIcon(name: string) {
  switch (name) {
    case "Server":
      return Server;
    case "Sparkles":
      return Sparkles;
    case "Code2":
      return Code2;
    case "Cpu":
      return Cpu;
    case "Shield":
      return Shield;
    case "Briefcase":
      return Briefcase;
    default:
      return Layers;
  }
}

export default function ServicesSection() {
  const { services } = usePortfolio();

  if (!services || services.length === 0) return null;

  return (
    <section className="cms-section-compact px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-7 sm:mb-8 max-w-2xl">
        <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
          Capabilities
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-slate-900 dark:text-white">
          Engineering &amp; Strategy Services
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
          Full-stack web delivery, scalable backend APIs, and strategic digital solutions designed for commercial growth.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((service, index) => {
          const Icon = resolveServiceIcon(service.icon);
          return (
            <motion.div
              key={service._id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  {service.timeline ? (
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {service.timeline}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {service.description}
                </p>
              </div>

              {service.features?.length > 0 && (
                <ul className="space-y-2 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
                  {service.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                    >
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
