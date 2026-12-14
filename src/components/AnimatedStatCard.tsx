import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";

interface AnimatedStatCardProps {
  label: string;
  value: string;
  index: number;
  animationsEnabled?: boolean;
}

interface ParsedStat {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
  isNumeric: boolean;
}

function parseStatValue(rawValue: string): ParsedStat {
  const trimmed = String(rawValue ?? "").trim();
  const match = trimmed.match(/^([^\d.-]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return {
      prefix: "",
      target: 0,
      decimals: 0,
      suffix: trimmed,
      isNumeric: false,
    };
  }
  const [, prefix, numericPart, suffix] = match;
  const decimalIdx = numericPart.indexOf(".");
  const decimals = decimalIdx >= 0 ? numericPart.length - decimalIdx - 1 : 0;
  return {
    prefix,
    target: Number(numericPart),
    decimals,
    suffix,
    isNumeric: true,
  };
}

export default function AnimatedStatCard({
  label,
  value,
  index,
  animationsEnabled = true,
}: AnimatedStatCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();
  const parsed = useMemo(() => parseStatValue(value), [value]);

  const shouldAnimate =
    animationsEnabled && !prefersReducedMotion && parsed.isNumeric;

  const [displayNumber, setDisplayNumber] = useState<number>(() =>
    shouldAnimate ? 0 : parsed.target
  );
  const animatedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!parsed.isNumeric) return;
    if (!shouldAnimate) {
      setDisplayNumber(parsed.target);
      return;
    }
    if (!inView || animatedKeyRef.current === value) return;

    animatedKeyRef.current = value;
    const controls = animate(0, parsed.target, {
      duration: 1.45,
      delay: Math.min(index * 0.1, 0.35),
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayNumber(latest);
      },
      onComplete: () => {
        setDisplayNumber(parsed.target);
      },
    });

    return () => {
      controls.stop();
    };
  }, [inView, index, parsed.isNumeric, parsed.target, shouldAnimate, value]);

  const formattedValue = useMemo(() => {
    if (!parsed.isNumeric) return value;
    const formatted =
      parsed.decimals > 0
        ? displayNumber.toFixed(parsed.decimals)
        : Math.round(displayNumber).toString();
    return `${parsed.prefix}${formatted}${parsed.suffix}`;
  }, [displayNumber, parsed, value]);

  return (
    <motion.div
      ref={cardRef}
      initial={
        animationsEnabled && !prefersReducedMotion
          ? { opacity: 0, y: 18 }
          : false
      }
      whileInView={
        animationsEnabled && !prefersReducedMotion
          ? { opacity: 1, y: 0 }
          : undefined
      }
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.45,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={
        animationsEnabled && !prefersReducedMotion ? { y: -5 } : undefined
      }
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/55 backdrop-blur-md p-4 sm:p-5 transition-all duration-200 hover:border-indigo-400/60 dark:hover:border-indigo-400/50 hover:shadow-xl hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/15"
    >
      {/* Subtle top glass sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      />

      <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
        {formattedValue}
      </div>
      <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 mt-1.5 leading-snug">
        {label}
      </div>
    </motion.div>
  );
}
