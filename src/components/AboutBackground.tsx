import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import { usePortfolio } from "@/context/PortfolioContext";

interface ParticleMote {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

const PARTICLE_MOTES: ParticleMote[] = [
  { id: 1, left: "8%", top: "18%", size: 4, color: "#38bdf8", duration: 9, delay: 0, driftX: 14, driftY: -22 },
  { id: 2, left: "16%", top: "72%", size: 3, color: "#8b5cf6", duration: 11, delay: 1.2, driftX: -12, driftY: -18 },
  { id: 3, left: "26%", top: "30%", size: 5, color: "#60a5fa", duration: 12, delay: 0.6, driftX: 16, driftY: -24 },
  { id: 4, left: "35%", top: "84%", size: 3, color: "#38bdf8", duration: 10, delay: 2.1, driftX: 10, driftY: -20 },
  { id: 5, left: "46%", top: "14%", size: 4, color: "#818cf8", duration: 13, delay: 0.4, driftX: -14, driftY: -16 },
  { id: 6, left: "54%", top: "64%", size: 3, color: "#38bdf8", duration: 9.5, delay: 1.8, driftX: 12, driftY: -22 },
  { id: 7, left: "63%", top: "24%", size: 5, color: "#8b5cf6", duration: 11.5, delay: 0.9, driftX: -16, driftY: -20 },
  { id: 8, left: "72%", top: "78%", size: 4, color: "#60a5fa", duration: 10.5, delay: 2.6, driftX: 14, driftY: -18 },
  { id: 9, left: "81%", top: "36%", size: 3, color: "#38bdf8", duration: 12.5, delay: 0.3, driftX: -10, driftY: -24 },
  { id: 10, left: "89%", top: "68%", size: 4, color: "#818cf8", duration: 9.8, delay: 1.5, driftX: 12, driftY: -19 },
  { id: 11, left: "93%", top: "20%", size: 3, color: "#60a5fa", duration: 11.2, delay: 2.2, driftX: -14, driftY: -16 },
  { id: 12, left: "22%", top: "54%", size: 3, color: "#a78bfa", duration: 10.8, delay: 0.7, driftX: 10, driftY: -20 },
];

export default function AboutBackground() {
  const { resolvedTheme } = useTheme();
  const { settings } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();

  const isLight = resolvedTheme === "light";
  const shouldAnimate =
    !prefersReducedMotion && (settings?.animationsEnabled ?? true);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle Animated Architectural Grid matching Hero & Navbar */}
      <motion.div
        className="absolute -inset-14"
        animate={
          shouldAnimate
            ? {
                x: [0, 28, 0],
                y: [0, 18, 0],
                opacity: isLight ? [0.6, 0.85, 0.6] : [0.55, 0.85, 0.55],
              }
            : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 18,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        style={{
          backgroundImage: isLight
            ? "linear-gradient(to right, rgba(79,70,229,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(79,70,229,0.065) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(148,163,184,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.075) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 82% 72% at 50% 50%, black 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 82% 72% at 50% 50%, black 30%, transparent 100%)",
        }}
      />

      {/* Soft Floating Indigo Gradient Orb (Top-Left) */}
      <motion.div
        className="absolute -top-24 -left-24 w-[28rem] h-[28rem] rounded-full blur-[110px]"
        animate={
          shouldAnimate
            ? {
                x: [0, 36, -12, 0],
                y: [0, 24, 10, 0],
                scale: [1, 1.08, 0.96, 1],
              }
            : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 16,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(99,102,241,0.16) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(99,102,241,0.28) 0%, transparent 70%)",
        }}
      />

      {/* Soft Floating Sky/Violet Gradient Orb (Right behind 3D Profile showcase) */}
      <motion.div
        className="absolute top-1/4 -right-20 w-[30rem] h-[30rem] rounded-full blur-[120px]"
        animate={
          shouldAnimate
            ? {
                x: [0, -30, 14, 0],
                y: [0, -28, 16, 0],
                scale: [1, 1.1, 0.95, 1],
              }
            : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 19,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(139,92,246,0.1) 45%, transparent 72%)"
            : "radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(139,92,246,0.18) 45%, transparent 72%)",
        }}
      />

      {/* Soft Bottom-Center Violet Wash */}
      <motion.div
        className="absolute -bottom-28 left-1/3 w-[26rem] h-[26rem] rounded-full blur-[120px]"
        animate={
          shouldAnimate
            ? {
                x: [0, 24, -18, 0],
                y: [0, -16, 12, 0],
              }
            : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 21,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)",
        }}
      />

      {/* Lightweight Floating Particle Motes echoing Hero 3D Field */}
      {PARTICLE_MOTES.map((mote) => (
        <motion.span
          key={mote.id}
          className="absolute rounded-full"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            backgroundColor: mote.color,
            boxShadow: isLight
              ? `0 0 8px ${mote.color}66`
              : `0 0 12px ${mote.color}aa`,
            opacity: isLight ? 0.35 : 0.5,
          }}
          animate={
            shouldAnimate
              ? {
                  x: [0, mote.driftX, 0],
                  y: [0, mote.driftY, 0],
                  opacity: isLight ? [0.2, 0.5, 0.2] : [0.25, 0.72, 0.25],
                  scale: [1, 1.25, 1],
                }
              : undefined
          }
          transition={
            shouldAnimate
              ? {
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : undefined
          }
        />
      ))}

      {/* Top & bottom soft edge dissolves for seamless continuity with adjacent sections */}
      <div
        className="absolute inset-x-0 top-0 h-20"
        style={{
          background: isLight
            ? "linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)"
            : "linear-gradient(to bottom, rgba(7,9,18,0.85), transparent)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-20"
        style={{
          background: isLight
            ? "linear-gradient(to top, rgba(255,255,255,0.9), transparent)"
            : "linear-gradient(to top, rgba(7,9,18,0.85), transparent)",
        }}
      />
    </div>
  );
}
