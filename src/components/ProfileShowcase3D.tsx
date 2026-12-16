import { useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

export interface TechBadgeItem {
  name: string;
  imageUrl: string;
}

const DEFAULT_PROFILE_IMG =
  "https://i.ibb.co.com/ccjhnL0C/Whats-App-Image-2026-05-18-at-3-00-43-AM.jpg";

const DEFAULT_TECH_BADGES: TechBadgeItem[] = [
  {
    name: "React",
    imageUrl: "https://i.ibb.co.com/FqsRXqh/3493567-520379-PJ0663-525.jpg",
  },
  {
    name: "TypeScript",
    imageUrl: "https://i.ibb.co.com/w6bTzJ4/6051733-61529.jpg",
  },
  {
    name: "MongoDB",
    imageUrl: "https://i.ibb.co.com/sVWvsZ4/22072203-6549945.jpg",
  },
  {
    name: "Node.js",
    imageUrl:
      "https://images.ctfassets.net/aq13lwl6616q/7cS8gBoWulxkWNWEm0FspJ/c7eb42dd82e27279307f8b9fc9b136fa/nodejs_cover_photo_smaller_size.png",
  },
];

const CORNER_POSITIONS = [
  "left-0 sm:-left-6 top-5 sm:top-8",
  "right-0 sm:-right-6 top-14 sm:top-20",
  "left-0 sm:-left-6 bottom-12 sm:bottom-16",
  "right-0 sm:-right-6 bottom-4 sm:bottom-7",
];

const FLOAT_TIMINGS = [
  { duration: 4.2, delay: 0, distance: -7 },
  { duration: 4.8, delay: 0.6, distance: -6 },
  { duration: 4.5, delay: 1.1, distance: -8 },
  { duration: 5.0, delay: 1.6, distance: -6 },
];

interface BadgeCardProps {
  badge: TechBadgeItem;
  index: number;
  shouldAnimate: boolean;
  className?: string;
}

function FloatingTechBadge({
  badge,
  index,
  shouldAnimate,
  className = "",
}: BadgeCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const timing = FLOAT_TIMINGS[index % FLOAT_TIMINGS.length];
  const initials = badge.name.slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={shouldAnimate ? { opacity: 0, y: 12, scale: 0.92 } : false}
      whileInView={shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : undefined}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: 0.12 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      style={{ transform: "translateZ(36px)" }}
    >
      <motion.div
        animate={
          shouldAnimate
            ? {
                y: [0, timing.distance, 0],
              }
            : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: timing.duration,
                delay: timing.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        whileHover={shouldAnimate ? { y: -4, scale: 1.04 } : undefined}
        className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/92 dark:bg-slate-900/90 backdrop-blur-md shadow-[0_14px_34px_-10px_rgba(79,70,229,0.22),0_4px_12px_-4px_rgba(15,23,42,0.1)] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.6)] pointer-events-auto"
      >
        <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-slate-700/70 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          {badge.imageUrl && !imgFailed ? (
            <img
              src={badge.imageUrl}
              alt={badge.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display text-xs font-bold text-indigo-600 dark:text-sky-400">
              {initials}
            </span>
          )}
        </div>
        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap pr-0.5">
          {badge.name}
        </span>
      </motion.div>
    </motion.div>
  );
}

interface ProfileShowcase3DProps {
  profileImage?: string;
  profileName?: string;
  techBadges?: TechBadgeItem[];
  animationsEnabled?: boolean;
}

export default function ProfileShowcase3D({
  profileImage,
  profileName = "MD Jahid Hossain",
  techBadges,
  animationsEnabled = true,
}: ProfileShowcase3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animationsEnabled && !prefersReducedMotion;
  const [portraitFailed, setPortraitFailed] = useState(false);

  const badges = techBadges !== undefined ? techBadges : DEFAULT_TECH_BADGES;
  const cornerBadges = badges.slice(0, 4);
  const extraBadges = badges.slice(4);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 170, damping: 24, mass: 0.7 });
  const smoothY = useSpring(mouseY, { stiffness: 170, damping: 24, mass: 0.7 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);

  const glareX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
  const glareGradient = useMotionTemplate`radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255,255,255,0.24), rgba(165,180,252,0.08) 45%, transparent 75%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shouldAnimate) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="relative w-full max-w-[310px] min-[375px]:max-w-[348px] sm:max-w-[440px] lg:max-w-[490px] px-3 min-[375px]:px-4 sm:px-7 py-2 select-none"
        style={{ perspective: 1200 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Ambient Layered Indigo/Purple Depth Shadow Behind Portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-[36px] bg-gradient-to-tr from-indigo-500/22 via-violet-500/18 to-sky-400/22 dark:from-indigo-500/28 dark:via-violet-500/22 dark:to-sky-400/24 blur-3xl"
        />

        {/* 3D Pointer Tilt Container */}
        <motion.div
          style={
            shouldAnimate
              ? {
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
          whileHover={shouldAnimate ? { scale: 1.015 } : undefined}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-[272px] min-[375px]:max-w-[310px] sm:max-w-[390px] lg:max-w-[430px] xl:max-w-[450px]"
        >
          {/* Continuous Vertical Floating Wrapper */}
          <motion.div
            animate={
              shouldAnimate
                ? {
                    y: [0, -10, 0],
                  }
                : undefined
            }
            transition={
              shouldAnimate
                ? {
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : undefined
            }
            style={{ transformStyle: "preserve-3d" }}
            className="relative"
          >
            {/* Large Softly Rounded Rectangular Portrait Card */}
            <div className="relative aspect-[4/5] w-full rounded-[30px] p-[3px] bg-gradient-to-br from-indigo-500/45 via-white to-violet-500/45 dark:from-indigo-500/45 dark:via-slate-800 dark:to-sky-400/40 shadow-[0_32px_70px_-18px_rgba(79,70,229,0.28),0_18px_38px_-14px_rgba(15,23,42,0.16)] dark:shadow-[0_32px_70px_-18px_rgba(56,189,248,0.22),0_18px_40px_-12px_rgba(0,0,0,0.7)]">
              <div className="relative w-full h-full rounded-[27px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                {!portraitFailed ? (
                  <img
                    src={profileImage || DEFAULT_PROFILE_IMG}
                    alt={profileName}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover object-top transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 flex items-center justify-center text-white font-display font-bold text-5xl">
                    JH
                  </div>
                )}

                {/* Subtle Studio Depth Shading */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-white/10 dark:from-slate-950/35 dark:to-transparent"
                />

                {/* Interactive Specular Reflection Sheen */}
                {shouldAnimate && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-75"
                    style={{ background: glareGradient }}
                  />
                )}
              </div>
            </div>

            {/* Clean Floating Technology Badges around the Frame (Zero Orbit Rings) */}
            {cornerBadges.map((badge, idx) => (
              <FloatingTechBadge
                key={`${badge.name}-${idx}`}
                badge={badge}
                index={idx}
                shouldAnimate={shouldAnimate}
                className={`absolute z-20 pointer-events-none ${CORNER_POSITIONS[idx]}`}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Extra Admin-Added Badges (5th+) Rendered Cleanly Underneath */}
      {extraBadges.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 px-2">
          {extraBadges.map((badge, idx) => (
            <FloatingTechBadge
              key={`${badge.name}-${idx + 4}`}
              badge={badge}
              index={idx + 4}
              shouldAnimate={shouldAnimate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
