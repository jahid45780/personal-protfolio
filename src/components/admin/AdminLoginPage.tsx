import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "framer-motion";
import { Lock, ShieldCheck, ArrowLeft, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AdminLoginPage() {
  const {
    isAuthenticated,
    isLoading,
    needsSetup,
    requiresSetupCode,
    login,
    setupInitialAdmin,
  } = useAuth();
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (needsSetup) {
        await setupInitialAdmin({
          name,
          email,
          password,
          ...(requiresSetupCode ? { setupCode } : {}),
        });
      } else {
        await login({ email, password });
      }
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center pt-20 px-4 bg-[#f4f6fb] dark:bg-[#070912]">
        <div className="w-full max-w-md h-80 rounded-2xl border border-slate-200 dark:border-indigo-500/20 bg-white/80 dark:bg-[#0d1326]/80 animate-pulse" />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center pt-24 pb-14 px-4 bg-[#f4f6fb] dark:bg-[#070912] text-slate-900 dark:text-white overflow-hidden">
      {/* Ambient 3D Radial Lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute top-1/4 left-1/4 w-[380px] h-[380px] rounded-full blur-3xl opacity-45 dark:opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[360px] h-[360px] rounded-full blur-3xl opacity-40 dark:opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md space-y-5"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div
          className="relative rounded-2xl border border-slate-200/90 dark:border-indigo-500/25 bg-white/88 dark:bg-[#0c1121]/88 backdrop-blur-xl p-6 sm:p-8 space-y-6 overflow-hidden"
          style={{
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.1), 0 24px 54px -16px rgba(2,6,23,0.85), 0 8px 26px -10px rgba(99,102,241,0.22)"
              : "inset 0 1px 0 rgba(255,255,255,0.95), 0 20px 48px -16px rgba(15,23,42,0.14), 0 8px 22px -10px rgba(99,102,241,0.16)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-80"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(129,140,248,0.7), rgba(168,85,247,0.7), transparent)",
            }}
          />

          <div className="space-y-2.5">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center border text-white"
              style={{
                borderColor: "rgba(165, 180, 252, 0.35)",
                background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.3), 0 10px 20px -6px rgba(79,70,229,0.55)",
              }}
            >
              {needsSetup ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {needsSetup ? "Claim Admin Workspace" : "Admin Sign In"}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {needsSetup
                ? "Create the initial administrator account to manage portfolio content. Public registration locks permanently once claimed."
                : "Sign in with your administrator credentials to manage your portfolio."}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-setup-name"
                  className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="admin-setup-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="MD Jahid Hossain"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                autoComplete={needsSetup ? "new-password" : "current-password"}
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  needsSetup
                    ? "Min 8 chars (uppercase, lowercase & number)"
                    : "Enter your password"
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
              {needsSetup && (
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Must be 8–128 characters and include uppercase, lowercase, and a number.
                </p>
              )}
            </div>

            {needsSetup && requiresSetupCode && (
              <div>
                <label
                  htmlFor="admin-setup-code"
                  className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
                >
                  Setup Verification Code
                </label>
                <input
                  id="admin-setup-code"
                  type="password"
                  autoComplete="one-time-code"
                  required
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value)}
                  placeholder="Enter ADMIN_SETUP_CODE"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            )}

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 55%, #7c3aed 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.28), 0 10px 22px -6px rgba(79,70,229,0.55)",
              }}
            >
              {submitting
                ? "Please wait..."
                : needsSetup
                ? "Create Admin Account"
                : "Sign In to Dashboard"}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
