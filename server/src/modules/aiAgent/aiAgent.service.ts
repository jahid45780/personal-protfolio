import crypto from "node:crypto";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import type {
  AiAgentSettingsConfig,
  AiAnalyticsRecord,
  AiConversationMessage,
  AiConversationRecord,
  AiKnowledgeCategory,
  AiKnowledgeEntry,
  AiProviderCallStatus,
  AiProviderId,
} from "./aiAgent.interface.js";
import { AiAgentSettingsModel } from "./aiAgentSettings.model.js";
import { AiAnalyticsModel } from "./aiAnalytics.model.js";
import { AiConversationModel } from "./aiConversation.model.js";
import {
  SEED_AI_KNOWLEDGE,
  aiKnowledgeRepo,
  buildGroundedSystemInstruction,
  containsBlockedCompanyData,
  detectPromptInjection,
  listKnowledgeEntries,
  redactSensitiveOutput,
  retrieveGroundedContext,
} from "./aiKnowledge.service.js";
import {
  generateReplyWithAdapter,
  getProviderStatusMap,
} from "./aiProvider.adapter.js";

export const DEFAULT_AI_AGENT_SETTINGS: AiAgentSettingsConfig = {
  key: "primary",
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
  provider: env.AI_PROVIDER || "gemini",
  modelId: env.AI_MODEL || "gemini-4-hydrogen",
  systemInstructions:
    "Represent MD Jahid Hossain professionally. Answer questions about his personal profile, education, technical skills, development expertise, portfolio projects, and professional interests using only verified information. Do not invent facts or provide information about unrelated companies or businesses.",
  maxResponseLength: 750,
  maxHistoryMessages: 10,
  rateLimitPerMinute: 12,
  requestTimeoutMs: env.AI_REQUEST_TIMEOUT_MS || 15000,
  fallbackMessage:
    "Live AI responses are temporarily unavailable right now. Feel free to explore MD Jahid Hossain's projects, skills, and education across the portfolio, or send a message via the Contact page.",
  quotaExceededMessage:
    "Jahid AI has reached its free-tier request limit for the moment. Please try again shortly or reach out directly through the Contact page.",
  retentionDays: 30,
};

export const DEFAULT_AI_ANALYTICS: AiAnalyticsRecord = {
  key: "primary",
  totalConversations: 0,
  totalMessages: 0,
  providerErrors: 0,
  quotaExceededEvents: 0,
  fallbackResponses: 0,
  topQuestions: [],
  dailyUsage: [],
};

export const aiAgentSettingsRepo = new Repository<Record<string, unknown>>(
  AiAgentSettingsModel,
  "aiAgentSettings",
  [DEFAULT_AI_AGENT_SETTINGS as unknown as Record<string, unknown>]
);

export const aiAnalyticsRepo = new Repository<Record<string, unknown>>(
  AiAnalyticsModel,
  "aiAnalytics",
  [DEFAULT_AI_ANALYTICS as unknown as Record<string, unknown>]
);

export const aiConversationRepo = new Repository<Record<string, unknown>>(
  AiConversationModel,
  "aiConversations",
  []
);

// Sliding window per-minute rate limit buckets keyed by client IP/session
const chatRateBuckets = new Map<string, number[]>();

let cleanupPromise: Promise<void> | null = null;

/**
 * Idempotent migration that removes legacy DARKVENCE / unrelated external-company data
 * strictly from AI Agent collections (aiAgentSettings, aiKnowledge, aiConversations, aiAnalytics)
 * without touching public portfolio sections (siteSettings.company, experiences, projects, footer).
 */
export async function ensureAiPersonalScopeSanitized(): Promise<void> {
  if (cleanupPromise) return cleanupPromise;

  cleanupPromise = (async () => {
    try {
      // 1. Sanitize aiAgentSettings if any field references blocked company term
      const existingSettings = await aiAgentSettingsRepo.findOne({ key: "primary" });
      if (existingSettings) {
        const s = existingSettings as unknown as Partial<AiAgentSettingsConfig>;
        const patch: Partial<AiAgentSettingsConfig> = {};
        if (containsBlockedCompanyData(s.description)) {
          patch.description = DEFAULT_AI_AGENT_SETTINGS.description;
        }
        if (containsBlockedCompanyData(s.welcomeMessage)) {
          patch.welcomeMessage = DEFAULT_AI_AGENT_SETTINGS.welcomeMessage;
        }
        if (containsBlockedCompanyData(s.systemInstructions)) {
          patch.systemInstructions = DEFAULT_AI_AGENT_SETTINGS.systemInstructions;
        }
        if (containsBlockedCompanyData(s.fallbackMessage)) {
          patch.fallbackMessage = DEFAULT_AI_AGENT_SETTINGS.fallbackMessage;
        }
        if (containsBlockedCompanyData(s.quotaExceededMessage)) {
          patch.quotaExceededMessage = DEFAULT_AI_AGENT_SETTINGS.quotaExceededMessage;
        }
        if (
          Array.isArray(s.suggestedQuestions) &&
          s.suggestedQuestions.some((q) => containsBlockedCompanyData(q))
        ) {
          patch.suggestedQuestions = DEFAULT_AI_AGENT_SETTINGS.suggestedQuestions;
        }
        if (Object.keys(patch).length > 0) {
          await aiAgentSettingsRepo.upsertOne(
            { key: "primary" },
            { ...existingSettings, ...patch }
          );
        }
      }

      // 2. Purge any DARKVENCE or outdated legacy seed entries from aiKnowledge and sync clean personal seeds
      const LEGACY_REPLACED_TITLES = new Set([
        "verified technical stack (frontend, backend & ai)",
        "development interests & core engineering expertise",
      ]);

      const kbRes = await aiKnowledgeRepo.findAll({ limit: 200 });
      const dirtyKbIds = kbRes.items
        .filter((item) => {
          const titleLower = String(item.title || "").trim().toLowerCase();
          return (
            containsBlockedCompanyData(item) ||
            LEGACY_REPLACED_TITLES.has(titleLower)
          );
        })
        .map((item) => String(item._id || ""))
        .filter(Boolean);

      if (dirtyKbIds.length > 0) {
        await Promise.all(dirtyKbIds.map((id) => aiKnowledgeRepo.deleteById(id)));
      }

      const cleanKbAfterDelete = kbRes.items.filter((item) => {
        const titleLower = String(item.title || "").trim().toLowerCase();
        return (
          !containsBlockedCompanyData(item) &&
          !LEGACY_REPLACED_TITLES.has(titleLower)
        );
      });

      const byTitle = new Map(
        cleanKbAfterDelete.map((item) => [
          String(item.title || "").trim().toLowerCase(),
          item,
        ])
      );

      for (const seed of SEED_AI_KNOWLEDGE) {
        const titleLower = seed.title.trim().toLowerCase();
        const existing = byTitle.get(titleLower);
        if (!existing) {
          await aiKnowledgeRepo.create(seed as unknown as Record<string, unknown>);
        } else if (
          titleLower === "md jahid hossain — personal profile & education" &&
          String(existing.content || "").includes("Business Development Manager")
        ) {
          await aiKnowledgeRepo.updateById(
            String(existing._id),
            seed as unknown as Record<string, unknown>
          );
        }
      }

      // 3. Remove stored AI conversations that contain legacy DARKVENCE turns
      const convRes = await aiConversationRepo.findAll({ limit: 200 });
      const dirtyConvIds = convRes.items
        .filter((conv) => containsBlockedCompanyData(conv))
        .map((conv) => String(conv._id || ""))
        .filter(Boolean);

      if (dirtyConvIds.length > 0) {
        await Promise.all(dirtyConvIds.map((id) => aiConversationRepo.deleteById(id)));
      }

      // 4. Filter legacy DARKVENCE questions out of aiAnalytics.topQuestions
      const analyticsDoc = await aiAnalyticsRepo.findOne({ key: "primary" });
      if (analyticsDoc && Array.isArray(analyticsDoc.topQuestions)) {
        const filteredQuestions = analyticsDoc.topQuestions.filter(
          (q) => !containsBlockedCompanyData(q)
        );
        if (filteredQuestions.length !== analyticsDoc.topQuestions.length) {
          await aiAnalyticsRepo.upsertOne(
            { key: "primary" },
            { ...analyticsDoc, topQuestions: filteredQuestions }
          );
        }
      }
    } catch {
      // Non-fatal: runtime retrieval & response filtering still enforce personal-only scope
    }
  })();

  return cleanupPromise;
}

function enforcePerMinuteRateLimit(clientKey: string, limitPerMinute: number): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const recent = (chatRateBuckets.get(clientKey) || []).filter((ts) => ts > windowStart);
  if (recent.length >= limitPerMinute) {
    chatRateBuckets.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  chatRateBuckets.set(clientKey, recent);

  if (chatRateBuckets.size > 500) {
    for (const [key, timestamps] of chatRateBuckets.entries()) {
      if (!timestamps.some((t) => t > windowStart)) {
        chatRateBuckets.delete(key);
      }
    }
  }
  return true;
}

function mergeSettingsWithDefaults(
  raw: Partial<AiAgentSettingsConfig>
): AiAgentSettingsConfig {
  const cleanSuggested = Array.isArray(raw.suggestedQuestions)
    ? raw.suggestedQuestions.filter((q) => !containsBlockedCompanyData(q))
    : [];

  return {
    ...DEFAULT_AI_AGENT_SETTINGS,
    ...raw,
    description: containsBlockedCompanyData(raw.description)
      ? DEFAULT_AI_AGENT_SETTINGS.description
      : raw.description || DEFAULT_AI_AGENT_SETTINGS.description,
    welcomeMessage: containsBlockedCompanyData(raw.welcomeMessage)
      ? DEFAULT_AI_AGENT_SETTINGS.welcomeMessage
      : raw.welcomeMessage || DEFAULT_AI_AGENT_SETTINGS.welcomeMessage,
    systemInstructions: containsBlockedCompanyData(raw.systemInstructions)
      ? DEFAULT_AI_AGENT_SETTINGS.systemInstructions
      : raw.systemInstructions || DEFAULT_AI_AGENT_SETTINGS.systemInstructions,
    fallbackMessage: containsBlockedCompanyData(raw.fallbackMessage)
      ? DEFAULT_AI_AGENT_SETTINGS.fallbackMessage
      : raw.fallbackMessage || DEFAULT_AI_AGENT_SETTINGS.fallbackMessage,
    quotaExceededMessage: containsBlockedCompanyData(raw.quotaExceededMessage)
      ? DEFAULT_AI_AGENT_SETTINGS.quotaExceededMessage
      : raw.quotaExceededMessage || DEFAULT_AI_AGENT_SETTINGS.quotaExceededMessage,
    suggestedQuestions:
      cleanSuggested.length > 0
        ? cleanSuggested
        : DEFAULT_AI_AGENT_SETTINGS.suggestedQuestions,
    key: "primary",
  };
}

export async function getAdminAiAgentSettings(): Promise<
  AiAgentSettingsConfig & {
    providerEnvStatus: Record<AiProviderId, { configured: boolean; defaultModel: string }>;
  }
> {
  await ensureAiPersonalScopeSanitized();
  let doc = await aiAgentSettingsRepo.findOne({ key: "primary" });
  if (!doc) {
    doc = await aiAgentSettingsRepo.upsertOne(
      { key: "primary" },
      DEFAULT_AI_AGENT_SETTINGS as unknown as Record<string, unknown>
    );
  }
  const merged = mergeSettingsWithDefaults(
    doc as unknown as Partial<AiAgentSettingsConfig>
  );
  return {
    ...merged,
    providerEnvStatus: getProviderStatusMap(),
  };
}

export async function getPublicAiAgentConfig() {
  const settings = await getAdminAiAgentSettings();
  return {
    enabled: settings.enabled,
    floatingButtonEnabled: settings.floatingButtonEnabled,
    showOnHomepageOnly: settings.showOnHomepageOnly,
    agentName: settings.agentName,
    agentRole: settings.agentRole,
    description: settings.description,
    avatarStyle: settings.avatarStyle,
    avatarUrl: settings.avatarUrl,
    welcomeMessage: settings.welcomeMessage,
    availabilityStatus: settings.availabilityStatus,
    availabilityLabel: settings.availabilityLabel,
    suggestedQuestions: settings.suggestedQuestions,
    maxHistoryMessages: settings.maxHistoryMessages,
    providerConfigured: Boolean(settings.providerEnvStatus[settings.provider]?.configured),
  };
}

export async function updateAiAgentSettings(
  payload: Partial<AiAgentSettingsConfig>,
  actorEmail?: string
) {
  const current = await getAdminAiAgentSettings();
  const next: AiAgentSettingsConfig = {
    ...current,
    ...payload,
    key: "primary",
  };
  const updated = await aiAgentSettingsRepo.upsertOne(
    { key: "primary" },
    next as unknown as Record<string, unknown>
  );
  await recordActivity(
    "Updated AI Agent Settings",
    "AI Agent",
    actorEmail,
    `${next.agentName} (${next.provider}:${next.modelId})`
  );
  return {
    ...mergeSettingsWithDefaults(updated as unknown as Partial<AiAgentSettingsConfig>),
    providerEnvStatus: getProviderStatusMap(),
  };
}

export async function listAdminKnowledge(category?: AiKnowledgeCategory) {
  await ensureAiPersonalScopeSanitized();
  return listKnowledgeEntries(category);
}

export async function createKnowledgeEntry(
  payload: Omit<AiKnowledgeEntry, "_id">,
  actorEmail?: string
) {
  await ensureAiPersonalScopeSanitized();
  const created = await aiKnowledgeRepo.create(payload);
  await recordActivity("Added AI Knowledge", "AI Agent", actorEmail, payload.title);
  return created;
}

export async function updateKnowledgeEntry(
  id: string,
  payload: Partial<Omit<AiKnowledgeEntry, "_id">>,
  actorEmail?: string
) {
  const updated = await aiKnowledgeRepo.updateById(id, payload);
  if (!updated) {
    throw new ApiError(404, "Knowledge entry not found");
  }
  await recordActivity(
    "Updated AI Knowledge",
    "AI Agent",
    actorEmail,
    String(updated.title || id)
  );
  return updated;
}

export async function deleteKnowledgeEntry(id: string, actorEmail?: string) {
  const existing = await aiKnowledgeRepo.findById(id);
  if (!existing) {
    throw new ApiError(404, "Knowledge entry not found");
  }
  await aiKnowledgeRepo.deleteById(id);
  await recordActivity(
    "Deleted AI Knowledge",
    "AI Agent",
    actorEmail,
    String(existing.title || id)
  );
}

async function getOrInitAnalytics(): Promise<AiAnalyticsRecord> {
  await ensureAiPersonalScopeSanitized();
  const existing = await aiAnalyticsRepo.findOne({ key: "primary" });
  if (existing) {
    return {
      ...DEFAULT_AI_ANALYTICS,
      ...(existing as unknown as Partial<AiAnalyticsRecord>),
      key: "primary",
    };
  }
  const created = await aiAnalyticsRepo.upsertOne(
    { key: "primary" },
    DEFAULT_AI_ANALYTICS as unknown as Record<string, unknown>
  );
  return {
    ...DEFAULT_AI_ANALYTICS,
    ...(created as unknown as Partial<AiAnalyticsRecord>),
    key: "primary",
  };
}

async function recordAiChatAnalytics(params: {
  question: string;
  isNewConversation: boolean;
  providerStatus: AiProviderCallStatus;
  usedFallback: boolean;
}) {
  const current = await getOrInitAnalytics();
  const today = new Date().toISOString().slice(0, 10);

  const nextDaily = [...(current.dailyUsage || [])];
  let dayEntry = nextDaily.find((d) => d.date === today);
  if (!dayEntry) {
    dayEntry = {
      date: today,
      conversations: 0,
      messages: 0,
      errors: 0,
      quotaExceeded: 0,
    };
    nextDaily.push(dayEntry);
  }

  dayEntry.messages += 2;
  if (params.isNewConversation) {
    dayEntry.conversations += 1;
  }
  const isError =
    params.providerStatus === "unavailable" ||
    params.providerStatus === "timeout" ||
    params.providerStatus === "unconfigured";
  if (isError) {
    dayEntry.errors += 1;
  }
  if (params.providerStatus === "quota_exceeded") {
    dayEntry.quotaExceeded += 1;
  }

  // Normalize & track top visitor questions (truncated, privacy-safe)
  const cleanQ = params.question.trim().replace(/\s+/g, " ").slice(0, 140);
  const nextTop = [...(current.topQuestions || [])];
  if (cleanQ.length >= 3 && !containsBlockedCompanyData(cleanQ)) {
    const existingQ = nextTop.find(
      (item) => item.question.toLowerCase() === cleanQ.toLowerCase()
    );
    if (existingQ) {
      existingQ.count += 1;
      existingQ.lastAskedAt = new Date().toISOString();
    } else {
      nextTop.push({
        question: cleanQ,
        count: 1,
        lastAskedAt: new Date().toISOString(),
      });
    }
  }
  nextTop.sort((a, b) => b.count - a.count);

  await aiAnalyticsRepo.upsertOne(
    { key: "primary" },
    {
      key: "primary",
      totalConversations:
        (current.totalConversations || 0) + (params.isNewConversation ? 1 : 0),
      totalMessages: (current.totalMessages || 0) + 2,
      providerErrors: (current.providerErrors || 0) + (isError ? 1 : 0),
      quotaExceededEvents:
        (current.quotaExceededEvents || 0) +
        (params.providerStatus === "quota_exceeded" ? 1 : 0),
      fallbackResponses: (current.fallbackResponses || 0) + (params.usedFallback ? 1 : 0),
      topQuestions: nextTop.slice(0, 20),
      dailyUsage: nextDaily.slice(-30),
    }
  );
}

export async function getAdminAiAnalytics() {
  const [analytics, convCount] = await Promise.all([
    getOrInitAnalytics(),
    aiConversationRepo.count(),
  ]);
  return {
    ...analytics,
    storedConversations: convCount,
  };
}

export async function pruneExpiredConversations() {
  const now = Date.now();
  const res = await aiConversationRepo.findAll({ limit: 100 });
  const expiredIds = res.items
    .filter((doc) => {
      if (!doc.expiresAt) return false;
      const exp = new Date(String(doc.expiresAt)).getTime();
      return !Number.isNaN(exp) && exp < now;
    })
    .map((doc) => doc._id);

  await Promise.all(expiredIds.map((id) => aiConversationRepo.deleteById(id)));
}

export async function listAdminConversations() {
  await ensureAiPersonalScopeSanitized();
  await pruneExpiredConversations();
  const res = await aiConversationRepo.findAll({
    limit: 60,
    sortBy: "updatedAt",
    sortOrder: "desc",
  });
  return res.items as unknown as AiConversationRecord[];
}

export async function deleteAdminConversation(id: string, actorEmail?: string) {
  const deleted = await aiConversationRepo.deleteById(id);
  if (!deleted) {
    throw new ApiError(404, "Conversation record not found");
  }
  await recordActivity("Deleted AI Conversation", "AI Agent", actorEmail, id);
}

export async function clearAllConversations(actorEmail?: string) {
  const all = await aiConversationRepo.findAll({ limit: 100 });
  await Promise.all(all.items.map((item) => aiConversationRepo.deleteById(item._id)));
  await recordActivity(
    "Cleared AI Conversations",
    "AI Agent",
    actorEmail,
    `${all.items.length} records cleared`
  );
}

export async function chatWithAiAgent(params: {
  message: string;
  sessionId?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  clientIp: string;
}): Promise<{
  reply: string;
  sessionId: string;
  timestamp: string;
  providerStatus: AiProviderCallStatus;
  usedFallback: boolean;
  provider: AiProviderId;
  modelId: string;
  suggestions: string[];
}> {
  const settings = await getAdminAiAgentSettings();
  if (!settings.enabled) {
    throw new ApiError(503, "Jahid AI Assistant is currently disabled by the site administrator.");
  }

  const sessionId =
    (params.sessionId || "").trim().slice(0, 64) ||
    `conv_${crypto.randomBytes(10).toString("hex")}`;

  const allowed = enforcePerMinuteRateLimit(
    `${params.clientIp}:${sessionId}`,
    settings.rateLimitPerMinute || 12
  );
  if (!allowed) {
    throw new ApiError(
      429,
      "Too many AI messages sent too quickly. Please wait a moment and try again."
    );
  }

  const userMessage = params.message.trim();
  const existingConv = await aiConversationRepo.findOne({ sessionId });

  // Retrieve recent turns cleanly from server-stored session first, fallback to validated client history
  const maxTurns = Math.max(2, Math.min(20, settings.maxHistoryMessages || 10));
  const rawTurns = existingConv && Array.isArray(existingConv.messages)
    ? (existingConv.messages as AiConversationMessage[])
        .slice(-maxTurns)
        .map((m) => ({ role: m.role, content: m.content }))
    : (params.history || []).slice(-maxTurns);

  // Strip any legacy turns referencing external company names before prompting the model
  const storedTurns = rawTurns.filter((t) => !containsBlockedCompanyData(t.content));

  const injectionFlagged = detectPromptInjection(userMessage);
  const { formattedContext } = await retrieveGroundedContext(userMessage);
  const systemInstruction = buildGroundedSystemInstruction({
    agentName: settings.agentName,
    agentRole: settings.agentRole,
    customInstructions: settings.systemInstructions,
    retrievedContext: formattedContext,
    injectionFlagged,
  });

  const adapterRes = await generateReplyWithAdapter({
    provider: settings.provider,
    modelId: settings.modelId,
    systemInstruction,
    conversationTurns: storedTurns,
    userMessage,
    timeoutMs: settings.requestTimeoutMs || 15000,
    maxResponseLength: settings.maxResponseLength || 750,
  });

  const nowIso = new Date().toISOString();
  let finalReply: string;
  let usedFallback = false;

  if (adapterRes.ok && adapterRes.text) {
    finalReply = redactSensitiveOutput(adapterRes.text);
    if (containsBlockedCompanyData(finalReply)) {
      finalReply =
        "I'm Jahid AI, the personal assistant for MD Jahid Hossain's developer portfolio. I can share verified details about his profile, education, technical skills, development expertise, and portfolio projects, and I don't provide information about unrelated companies or businesses.";
    }
  } else {
    usedFallback = true;
    if (adapterRes.status === "quota_exceeded") {
      finalReply = settings.quotaExceededMessage;
    } else {
      finalReply = settings.fallbackMessage;
    }
  }

  const userEntry: AiConversationMessage = {
    id: `m_${crypto.randomBytes(6).toString("hex")}`,
    role: "user",
    content: userMessage,
    timestamp: nowIso,
  };
  const assistantEntry: AiConversationMessage = {
    id: `m_${crypto.randomBytes(6).toString("hex")}`,
    role: "assistant",
    content: finalReply,
    timestamp: new Date().toISOString(),
    usedFallback,
    providerStatus: adapterRes.status,
  };

  const prevMessages =
    existingConv && Array.isArray(existingConv.messages)
      ? (existingConv.messages as AiConversationMessage[])
      : [];
  const nextMessages = [...prevMessages, userEntry, assistantEntry].slice(-40);
  const retentionMs = Math.max(1, settings.retentionDays || 30) * 86_400_000;
  const expiresAt = new Date(Date.now() + retentionMs).toISOString();

  await aiConversationRepo.upsertOne(
    { sessionId },
    {
      sessionId,
      lastQuestion: userMessage.slice(0, 200),
      summary: `${userMessage.slice(0, 90)}${userMessage.length > 90 ? "..." : ""}`,
      messageCount: nextMessages.length,
      provider: adapterRes.provider,
      modelId: adapterRes.modelId,
      messages: nextMessages,
      expiresAt,
    }
  );

  await recordAiChatAnalytics({
    question: userMessage,
    isNewConversation: !existingConv,
    providerStatus: adapterRes.status,
    usedFallback,
  });

  return {
    reply: finalReply,
    sessionId,
    timestamp: assistantEntry.timestamp,
    providerStatus: adapterRes.status,
    usedFallback,
    provider: adapterRes.provider,
    modelId: adapterRes.modelId,
    suggestions: settings.suggestedQuestions.slice(0, 4),
  };
}
