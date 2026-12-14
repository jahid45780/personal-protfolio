import { useTheme } from "next-themes";

export default function GlobalBackground() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: isLight ? "#f8fafc" : "#070912",
      }}
    >
      {/* Primary ambient lighting gradients */}
      <div
        className="absolute -top-40 -left-32 w-[34rem] h-[34rem] rounded-full blur-[130px] opacity-35 transition-opacity duration-500"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)"
            : "radial-gradient(circle, rgba(99,102,241,0.34), transparent 70%)",
        }}
      />
      <div
        className="absolute top-1/3 -right-32 w-[36rem] h-[36rem] rounded-full blur-[140px] opacity-30 transition-opacity duration-500"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(56,189,248,0.18), transparent 70%)"
            : "radial-gradient(circle, rgba(56,189,248,0.28), transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-48 left-1/3 w-[32rem] h-[32rem] rounded-full blur-[140px] opacity-25 transition-opacity duration-500"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(139,92,246,0.14), transparent 70%)"
            : "radial-gradient(circle, rgba(139,92,246,0.28), transparent 70%)",
        }}
      />

      {/* Subtle architectural hairline grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isLight
            ? "linear-gradient(to right, rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.035) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.045) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 35%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 35%, black 35%, transparent 100%)",
        }}
      />
    </div>
  );
}
