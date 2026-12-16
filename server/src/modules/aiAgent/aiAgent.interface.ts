export type AiProviderId = "gemini" | "groq" | "openrouter";

export type AiAvailabilityStatus = "online" | "busy" | "offline";

export type AiKnowledgeCategory =
  | "profile"
  | "skills"
  | "project"
  | "business"
  | "service"
  | "experience"
  | "goal"
  | "faq";

export type AiProviderCallStatus =
  | "ok"
  | "unconfigured"
  | "quota_exceeded"
  | "timeout"
  | "unavailable"
  | "disabled";

export interface AiAgentSettingsConfig {
  key: string;
  enabled: boolean;
  floatingButtonEnabled: boolean;
  showOnHomepageOnly: boolean;
  agentName: string;
  agentRole: string;
  description: string;
  avatarStyle: "orb" | "bot" | "sparkles" | "initials";
  avatarUrl: string;
  welcomeMessage: string;
  availabilityStatus: AiAvailabilityStatus;
  availabilityLabel: string;
  suggestedQuestions: string[];
  provider: AiProviderId;
  modelId: string;
  systemInstructions: string;
  maxResponseLength: number;
  maxHistoryMessages: number;
  rateLimitPerMinute: number;
  requestTimeoutMs: number;
  fallbackMessage: string;
  quotaExceededMessage: string;
  retentionDays: number;
}

export interface AiKnowledgeEntry {
  _id: string;
  category: AiKnowledgeCategory;
  title: string;
  content: string;
  tags: string[];
  priority: number;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  usedFallback?: boolean;
  providerStatus?: AiProviderCallStatus;
}

export interface AiConversationRecord {
  _id: string;
  sessionId: string;
  lastQuestion: string;
  summary: string;
  messageCount: number;
  provider: AiProviderId;
  modelId: string;
  messages: AiConversationMessage[];
  expiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiQuestionFrequency {
  question: string;
  count: number;
  lastAskedAt: string;
}

export interface AiDailyUsage {
  date: string;
  conversations: number;
  messages: number;
  errors: number;
  quotaExceeded: number;
}

export interface AiAnalyticsRecord {
  key: string;
  totalConversations: number;
  totalMessages: number;
  providerErrors: number;
  quotaExceededEvents: number;
  fallbackResponses: number;
  topQuestions: AiQuestionFrequency[];
  dailyUsage: AiDailyUsage[];
}
