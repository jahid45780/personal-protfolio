import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

export default function TestimonialsSection() {
  const { testimonials } = usePortfolio();
  const approved = testimonials.filter((t) => t.status === "approved");

  if (approved.length === 0) return null;

  return (
    <section className="cms-section-compact px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-7 sm:mb-8 max-w-2xl">
        <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
          Endorsements
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-slate-900 dark:text-white">
          Client &amp; Team Testimonials
        </h2>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
        {approved.map((item, idx) => (
          <motion.blockquote
            key={item._id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: idx * 0.08 }}
            className="shrink-0 w-[84vw] max-w-[340px] md:w-auto md:max-w-none snap-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Quote className="w-6 h-6 text-indigo-500/70" />
                <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating || 5 }).map((_, s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <footer className="pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center gap-3">
              {item.avatarUrl ? (
                <img
                  src={item.avatarUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-sky-400 flex items-center justify-center font-bold text-sm">
                  {item.name.charAt(0)}
                </div>
              )}
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {item.role}
                  {item.company ? ` · ${item.company}` : ""}
                </div>
              </div>
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  );
}
