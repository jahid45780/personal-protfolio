import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import Markdown from "react-markdown";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  Minus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { api, ApiClientError } from "@/lib/api";
import { usePortfolio, type PublicAiAgentConfig } from "@/context/PortfolioContext";
import { useNavigationMode } from "@/lib/useNavigationMode";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  usedFallback?: boolean;
  providerStatus?: string;
}

const STORAGE_MESSAGES_KEY = "jahid_ai_messages_v1";
const STORAGE_SESSION_KEY = "jahid_ai_session_v1";

const DEFAULT_AI_CONFIG: PublicAiAgentConfig = {
  enabled: true,
  floatingButtonEnabled: true,
  showOnHomepageOnly: true,
  agentName: "Jahid AI Assistant",
  agentRole: "Personal Portfolio AI Agent",
  description:
    "Personal AI assistant representing MD Jahid Hossain — Full-Stack Developer & Backend-Focused MERN Engineer.",
  avatarStyle: "orb",
  avatarUrl: "",
  welcomeMessage:
    "Hi! I'm Jahid AI, the personal AI assistant of MD Jahid Hossain. Ask me about his technical skills, education, development expertise, or portfolio projects!",
  availabilityStatus: "online",
  availabilityLabel: "Available for Inquiries",
  suggestedQuestions: [
    "Who is MD Jahid Hossain?",
    "What technologies does Jahid use?",
    "Tell me about his projects.",
    "What is his education background?",
    "What development services does he offer?",
    "How can I contact or hire him?",
  ],
  maxHistoryMessages: 10,
  providerConfigured: false,
};

function isSafeHref(href?: string): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function AgentAvatar({
  config,
  size = "md",
}: {
  config: PublicAiAgentConfig;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "sm"
      ? "w-8 h-8 rounded-xl"
      : size === "lg"
      ? "w-12 h-12 rounded-2xl"
      : "w-10 h-10 rounded-xl";

  if (config.avatarUrl) {
    return (
      <img
        src={config.avatarUrl}
        alt={config.agentName}
        referrerPolicy="no-referrer"
        className={`${sizeClass} object-cover border border-white/25 shadow-md shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} relative flex items-center justify-center shrink-0 text-white border border-white/25 overflow-hidden`}
      style={{
        background:
          "linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #0ea5e9 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 20px -6px rgba(99,102,241,0.55)",
      }}
    >
      {config.avatarStyle === "initials" ? (
        <span className="font-display font-extrabold text-xs tracking-tight">JA</span>
      ) : config.avatarStyle === "sparkles" ? (
        <Sparkles className={size === "lg" ? "w-5 h-5" : "w-4 h-4"} />
      ) : (
        <Bot className={size === "lg" ? "w-5 h-5" : "w-4 h-4"} />
      )}
    </div>
  );
}

const KNOWN_PUBLIC_PATHS = new Set([
  "/",
  "/skills",
  "/projects",
  "/experience",
  "/education",
  "/blog",
  "/contact",
]);

export default function FloatingAiAgent() {
  const location = useLocation();
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { aiAgentConfig, introComplete, settings } = usePortfolio();
  const { showBottomNav } = useNavigationMode();

  const isDark = resolvedTheme !== "light";
  const isAdminRoute = location.pathname.startsWith("/admin");
  const anchorOnRight = settings?.footer?.adminPortalPosition === "left";
  const isHomeRoute =
    location.pathname === "/" ||
    (!KNOWN_PUBLIC_PATHS.has(location.pathname) &&
      !location.pathname.startsWith("/blog/") &&
      !isAdminRoute);

  const cfg: PublicAiAgentConfig = useMemo(
    () => ({ ...DEFAULT_AI_CONFIG, ...(aiAgentConfig || {}) }),
    [aiAgentConfig]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [hasUnreadHint, setHasUnreadHint] = useState(true);
  const [sessionId, setSessionId] = useState<string>(() => {
    try {
      const rawMessages = window.sessionStorage.getItem(STORAGE_MESSAGES_KEY);
      if (rawMessages && /darkvence/i.test(rawMessages)) {
        window.sessionStorage.removeItem(STORAGE_MESSAGES_KEY);
        window.sessionStorage.removeItem(STORAGE_SESSION_KEY);
        return "";
      }
      return window.sessionStorage.getItem(STORAGE_SESSION_KEY) || "";
    } catch {
      return "";
    }
  });
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_MESSAGES_KEY);
      if (raw) {
        if (/darkvence/i.test(raw)) {
          window.sessionStorage.removeItem(STORAGE_MESSAGES_KEY);
          window.sessionStorage.removeItem(STORAGE_SESSION_KEY);
          return [];
        }
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const sendingRef = useRef(false);

  // Sync welcome message once config loads if chat is empty
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: "welcome-msg",
          role: "assistant",
          content: cfg.welcomeMessage,
          timestamp: new Date().toISOString(),
        },
      ];
    });
  }, [cfg.welcomeMessage]);

  useEffect(() => {
    try {
      if (messages.length > 0) {
        window.sessionStorage.setItem(
          STORAGE_MESSAGES_KEY,
          JSON.stringify(messages.slice(-30))
        );
      }
    } catch {
      // ignore storage quota
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (sessionId) {
        window.sessionStorage.setItem(STORAGE_SESSION_KEY, sessionId);
      }
    } catch {
      // ignore storage quota
    }
  }, [sessionId]);

  useEffect(() => {
    if (!isOpen) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, isSending, isOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const shouldRender =
    introComplete &&
    !isAdminRoute &&
    cfg.enabled &&
    cfg.floatingButtonEnabled &&
    (!cfg.showOnHomepageOnly || isHomeRoute);

  if (!shouldRender) {
    return null;
  }

  const handleOpen = () => {
    setIsOpen(true);
    setHasUnreadHint(false);
    window.setTimeout(() => inputRef.current?.focus(), 140);
  };

  const handleClearConversation = () => {
    const freshWelcome: ChatMessage = {
      id: `welcome-${Date.now()}`,
      role: "assistant",
      content: cfg.welcomeMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages([freshWelcome]);
    setSessionId("");
    setErrorBanner(null);
    try {
      window.sessionStorage.removeItem(STORAGE_MESSAGES_KEY);
      window.sessionStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? inputValue).trim();
    if (!text || sendingRef.current) return;

    sendingRef.current = true;
    setErrorBanner(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!rawText) setInputValue("");
    setIsSending(true);

    try {
      const historyPayload = nextHistory
        .filter((m) => m.id !== "welcome-msg" && !m.id.startsWith("welcome-"))
        .slice(-Math.max(2, cfg.maxHistoryMessages || 10), -1)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post<{
        reply: string;
        sessionId: string;
        timestamp: string;
        providerStatus: string;
        usedFallback: boolean;
      }>("/ai-agent/chat", {
        message: text,
        sessionId: sessionId || undefined,
        history: historyPayload,
      });

      if (res.data.sessionId) {
        setSessionId(res.data.sessionId);
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.data.reply,
        timestamp: res.data.timestamp || new Date().toISOString(),
        usedFallback: res.data.usedFallback,
        providerStatus: res.data.providerStatus,
      };
      setMessages((prev) => [...prev, aiMsg]);

      if (res.data.usedFallback) {
        if (res.data.providerStatus === "quota_exceeded") {
          setErrorBanner("Free-tier AI quota reached temporarily. Showing fallback guidance.");
        } else if (res.data.providerStatus === "unconfigured") {
          setErrorBanner("Live AI provider is awaiting server API key configuration.");
        } else {
          setErrorBanner("Live AI service is momentarily unavailable.");
        }
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError && err.statusCode === 429
          ? "Jahid AI is receiving too many messages. Please wait a moment and try again."
          : "Could not reach Jahid AI right now. Please try again shortly.";
      setErrorBanner(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: msg,
          timestamp: new Date().toISOString(),
          usedFallback: true,
        },
      ]);
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const statusDotClass =
    cfg.availabilityStatus === "online"
      ? "bg-emerald-400"
      : cfg.availabilityStatus === "busy"
      ? "bg-amber-400"
      : "bg-slate-400";

  const launcherBottomOffset = showBottomNav
    ? "calc(env(safe-area-inset-bottom, 0px) + 5.75rem)"
    : "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)";

  return (
    <>
      {/* Floating Assistant Launcher Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="jahid-ai-launcher"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 14 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed z-40 group flex items-center gap-2.5 ${
              anchorOnRight
                ? "right-4 sm:right-6 left-auto"
                : "left-4 sm:left-6 right-auto flex-row-reverse"
            }`}
            style={{ bottom: launcherBottomOffset }}
          >
            {/* Hover / Focus Tooltip */}
            <div
              role="tooltip"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border backdrop-blur-xl shadow-lg pointer-events-none opacity-0 ${
                anchorOnRight ? "translate-x-2" : "-translate-x-2"
              } group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200 whitespace-nowrap ${
                isDark
                  ? "bg-[#0d1326]/92 border-indigo-400/35 text-slate-100"
                  : "bg-white/95 border-indigo-200 text-slate-800"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ask Jahid AI</span>
            </div>

            {/* 3D Floating Orb Trigger */}
            <motion.button
              type="button"
              onClick={handleOpen}
              aria-label="Ask Jahid AI"
              title="Ask Jahid AI"
              whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              className="relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-2xl flex items-center justify-center border border-white/25 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              style={{
                background:
                  "linear-gradient(140deg, #4f46e5 0%, #7c3aed 55%, #0ea5e9 100%)",
                boxShadow: isDark
                  ? "inset 0 1px 0 rgba(255,255,255,0.35), 0 16px 36px -8px rgba(79,70,229,0.72), 0 0 24px -4px rgba(56,189,248,0.45)"
                  : "inset 0 1px 0 rgba(255,255,255,0.5), 0 16px 34px -8px rgba(79,70,229,0.48), 0 0 20px -4px rgba(99,102,241,0.35)",
              }}
            >
              {/* Soft outer ambient halo */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-[20px] opacity-40 blur-md bg-gradient-to-tr from-indigo-500 via-violet-500 to-sky-400 -z-10"
              />

              {cfg.avatarUrl ? (
                <img
                  src={cfg.avatarUrl}
                  alt={cfg.agentName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover border border-white/30"
                />
              ) : (
                <Bot className="w-7 h-7 drop-shadow-sm" />
              )}

              {/* Subtle status / notification indicator */}
              <span
                aria-hidden="true"
                className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 ${
                  isDark ? "border-[#070912]" : "border-white"
                } ${hasUnreadHint ? "bg-sky-400" : statusDotClass}`}
              />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Chat Interface Drawer / Bottom Sheet */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="jahid-ai-chat-panel"
            role="dialog"
            aria-modal="false"
            aria-label={cfg.agentName}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 20, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-0 sm:inset-auto z-50 sm:w-[400px] md:w-[420px] h-[100dvh] sm:h-[min(630px,calc(100vh-5.5rem))] sm:rounded-3xl border flex flex-col overflow-hidden backdrop-blur-2xl ${
              anchorOnRight ? "sm:right-6 sm:left-auto" : "sm:left-6 sm:right-auto"
            } ${
              showBottomNav ? "sm:bottom-24" : "sm:bottom-6"
            } ${
              isDark
                ? "bg-[#090e1e]/95 border-indigo-500/25 text-slate-100"
                : "bg-white/95 border-slate-200/90 text-slate-900"
            }`}
            style={{
              boxShadow: isDark
                ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 28px 64px -16px rgba(2,6,23,0.9), 0 0 36px -10px rgba(99,102,241,0.35)"
                : "inset 0 1px 0 rgba(255,255,255,0.95), 0 24px 56px -14px rgba(15,23,42,0.22), 0 0 30px -10px rgba(99,102,241,0.18)",
            }}
          >
            {/* Subtle animated top specular highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-80"
              style={{
                background: isDark
                  ? "linear-gradient(90deg, transparent, rgba(165,180,252,0.6), rgba(56,189,248,0.6), transparent)"
                  : "linear-gradient(90deg, transparent, rgba(99,102,241,0.5), transparent)",
              }}
            />

            {/* Header */}
            <header
              className={`px-4 py-3.5 border-b flex items-center justify-between gap-3 shrink-0 ${
                isDark
                  ? "border-slate-800/80 bg-slate-900/60"
                  : "border-slate-200/80 bg-slate-50/80"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <AgentAvatar config={cfg} size="md" />
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold truncate">
                    {cfg.agentName}
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`} />
                    <span className="truncate">{cfg.availabilityLabel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClearConversation}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  className="w-10 h-10 rounded-xl inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize AI chat"
                  title="Minimize"
                  className="hidden sm:inline-flex w-10 h-10 rounded-xl items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI chat"
                  title="Close"
                  className="w-10 h-10 rounded-xl inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-red-500 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Notice banner if fallback or quota warning occurs */}
            {errorBanner && (
              <div className="px-4 py-2 text-xs flex items-center gap-2 bg-amber-500/10 border-b border-amber-500/20 text-amber-700 dark:text-amber-300 shrink-0">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{errorBanner}</span>
              </div>
            )}

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mb-4">
                        <AgentAvatar config={cfg} size="sm" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] min-w-0 flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                          isUser
                            ? "rounded-br-sm text-white bg-gradient-to-br from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/20"
                            : isDark
                            ? "rounded-bl-sm bg-slate-800/80 border border-slate-700/70 text-slate-100"
                            : "rounded-bl-sm bg-slate-100 border border-slate-200/90 text-slate-800"
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="markdown-body space-y-2 [&>p]:leading-relaxed [&>ul]:list-disc [&>ul]:pl-4 [&>ul]:space-y-1 [&>ol]:list-decimal [&>ol]:pl-4 [&>ol]:space-y-1 [&_strong]:font-semibold">
                            <Markdown
                              components={{
                                a: ({ href, children }) =>
                                  isSafeHref(href) ? (
                                    <a
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline decoration-indigo-400/70 text-indigo-500 dark:text-sky-400 hover:opacity-80 break-all"
                                    >
                                      {children}
                                    </a>
                                  ) : (
                                    <span>{children}</span>
                                  ),
                              }}
                            >
                              {msg.content}
                            </Markdown>
                          </div>
                        )}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                        {formatTime(msg.timestamp)}
                      </span>
                      {msg.id.startsWith("err-") && !isSending && (
                        <button
                          type="button"
                          onClick={() => void sendMessage([...messages.slice(0, messages.indexOf(msg))].reverse().find((item) => item.role === "user")?.content)}
                          className="mt-1 px-1 text-xs font-medium text-indigo-600 dark:text-sky-400 hover:underline"
                        >
                          Retry
                        </button>
                      )}
                    </div>

                    {isUser && (
                      <div className="mb-4 w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isSending && (
                <div className="flex items-end gap-2 justify-start">
                  <AgentAvatar config={cfg} size="sm" />
                  <div
                    className={`rounded-2xl rounded-bl-sm px-4 py-3 border ${
                      isDark
                        ? "bg-slate-800/80 border-slate-700/70"
                        : "bg-slate-100 border-slate-200/90"
                    }`}
                    aria-label="Jahid AI is typing"
                  >
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { y: [0, -4, 0], opacity: [0.45, 1, 0.45] }
                          }
                          transition={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  duration: 0.75,
                                  repeat: Infinity,
                                  delay: dot * 0.14,
                                }
                          }
                          className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-sky-400"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Suggested Quick Prompts */}
              {messages.length <= 2 && cfg.suggestedQuestions?.length > 0 && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Suggested Questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cfg.suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={isSending}
                        onClick={() => void sendMessage(q)}
                        className={`text-left text-xs px-3 py-2 min-h-[36px] rounded-xl border transition-colors ${
                          isDark
                            ? "border-indigo-500/25 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-400/50"
                            : "border-indigo-200 bg-indigo-50/80 text-indigo-700 hover:bg-indigo-100"
                        } disabled:opacity-50`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className={`px-3.5 py-3 border-t shrink-0 ${
                isDark
                  ? "border-slate-800/80 bg-slate-900/75"
                  : "border-slate-200/80 bg-slate-50/90"
              }`}
              style={{
                paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))",
              }}
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  maxLength={1000}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Ask about Jahid's profile, skills, or projects..."
                  aria-label="Message Jahid AI"
                  className={`flex-1 min-w-0 max-h-28 resize-none rounded-2xl border px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/70 ${
                    isDark
                      ? "bg-slate-950/70 border-slate-700/80 text-slate-100 placeholder:text-slate-500"
                      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isSending}
                  aria-label="Send message"
                  className="min-w-[44px] min-h-[44px] rounded-2xl inline-flex items-center justify-center text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-45 disabled:cursor-not-allowed shadow-md shadow-indigo-500/25 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-1.5 px-1 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
                <span>Grounded in verified personal portfolio data</span>
                <span className="tabular-nums">{inputValue.length}/1000</span>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
