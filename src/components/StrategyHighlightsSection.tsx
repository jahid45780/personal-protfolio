import { motion, useReducedMotion } from "framer-motion";
import {
  Lightbulb,
  MessageSquare,
  Layers,
  Workflow,
  TrendingUp,
  Handshake,
  Target,
  Briefcase,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio, type StrategyHighlightItem } from "@/context/PortfolioContext";

const FALLBACK_ITEMS: StrategyHighlightItem[] = [
  {
    id: "sh-1",
    title: "Turning Business Ideas into Digital Products",
    description:
      "Translating early-stage concepts and commercial objectives into structured roadmaps, MVPs, and production web applications.",
    outcome: "Faster Idea-to-Launch",
    icon: "Lightbulb",
    enabled: true,
    order: 1,
  },
  {
    id: "sh-2",
    title: "Understanding Client Requirements Clearly",
    description:
      "Conducting structured discovery conversations that eliminate ambiguity between non-technical stakeholders and engineering execution.",
    outcome: "Zero Scope Guesswork",
    icon: "MessageSquare",
    enabled: true,
    order: 2,
  },
  {
    id: "sh-3",
    title: "Planning Scalable Digital Solutions",
    description:
      "Selecting durable full-stack architectures across React, Next.js, Node.js, MongoDB, and PostgreSQL built for long-term reliability.",
    outcome: "Built to Scale",
    icon: "Layers",
    enabled: true,
    order: 3,
  },
  {
    id: "sh-4",
    title: "Improving Business Workflows with Technology",
    description:
      "Replacing manual bottlenecks with custom dashboards, automated APIs, and streamlined operational portals.",
    outcome: "Operational Efficiency",
    icon: "Workflow",
    enabled: true,
    order: 4,
  },
  {
    id: "sh-5",
    title: "Supporting Digital Transformation",
    description:
      "Guiding teams and growing organizations from traditional processes to modern, measurable digital operations.",
    outcome: "Sustainable Growth",
    icon: "TrendingUp",
    enabled: true,
    order: 5,
  },
  {
    id: "sh-6",
    title: "Building Long-Term Business Relationships",
    description:
      "Partnering transparently beyond initial launch through proactive communication, strategic iteration, and reliable support.",
    outcome: "Trusted Partnerships",
    icon: "Handshake",
    enabled: true,
    order: 6,
  },
];

function resolveHighlightIcon(name?: string) {
  switch (name) {
    case "MessageSquare":
      return MessageSquare;
    case "Layers":
      return Layers;
    case "Workflow":
      return Workflow;
    case "TrendingUp":
      return TrendingUp;
    case "Handshake":
      return Handshake;
    case "Target":
      return Target;
    case "Briefcase":
      return Briefcase;
    default:
      return Lightbulb;
  }
}

export default function StrategyHighlightsSection() {
  const { settings } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();
  const animationsEnabled = settings?.animationsEnabled ?? true;
  const shouldAnimate = animationsEnabled && !prefersReducedMotion;

  const cfg = settings?.strategyHighlights;
  if (cfg && cfg.enabled === false) return null;

  const items = (cfg?.items?.length ? cfg.items : FALLBACK_ITEMS)
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (items.length === 0) return null;

  return (
    <section className="cms-section-compact px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7 sm:mb-9">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
            {cfg?.kicker || "Strategic Value"}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {cfg?.heading || "Technology Meets Business Strategy"}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {cfg?.subtitle ||
              "How full-stack engineering discipline and business development leadership work together to turn ambitious ideas into sustainable digital growth."}
          </p>
        </div>

        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 hover:border-indigo-500 transition-colors self-start md:self-auto whitespace-nowrap"
        >
          <span>Discuss Your Strategy</span>
          <ArrowUpRight className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, idx) => {
          const Icon = resolveHighlightIcon(item.icon);
          return (
            <motion.article
              key={item.id || `${item.title}-${idx}`}
              initial={shouldAnimate ? { opacity: 0, y: 16 } : false}
              whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.3) }}
              whileHover={shouldAnimate ? { y: -4 } : undefined}
              className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 flex flex-col justify-between gap-5 transition-colors hover:border-indigo-500/40 dark:hover:border-sky-400/40"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/15 to-sky-500/15 border border-indigo-500/20 text-indigo-600 dark:text-sky-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  {item.outcome ? (
                    <span className="text-xs font-semibold text-indigo-600 dark:text-sky-400">
                      {item.outcome}
                    </span>
                  ) : null}
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
