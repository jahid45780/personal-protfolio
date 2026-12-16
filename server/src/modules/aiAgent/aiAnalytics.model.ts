import mongoose, { Schema } from "mongoose";

const aiQuestionFrequencySchema = new Schema(
  {
    question: { type: String, required: true },
    count: { type: Number, default: 1 },
    lastAskedAt: { type: String, required: true },
  },
  { _id: false }
);

const aiDailyUsageSchema = new Schema(
  {
    date: { type: String, required: true },
    conversations: { type: Number, default: 0 },
    messages: { type: Number, default: 0 },
    errors: { type: Number, default: 0 },
    quotaExceeded: { type: Number, default: 0 },
  },
  { _id: false, suppressReservedKeysWarning: true }
);

const aiAnalyticsSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    totalConversations: { type: Number, default: 0 },
    totalMessages: { type: Number, default: 0 },
    providerErrors: { type: Number, default: 0 },
    quotaExceededEvents: { type: Number, default: 0 },
    fallbackResponses: { type: Number, default: 0 },
    topQuestions: { type: [aiQuestionFrequencySchema], default: [] },
    dailyUsage: { type: [aiDailyUsageSchema], default: [] },
  },
  { timestamps: true }
);

export const AiAnalyticsModel =
  mongoose.models.AiAnalytics ||
  mongoose.model("AiAnalytics", aiAnalyticsSchema);
