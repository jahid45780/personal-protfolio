import mongoose, { Schema } from "mongoose";

const aiAgentSettingsSchema = new Schema(
  {
    key: { type: String, default: "primary", unique: true, index: true },
    enabled: { type: Boolean, default: true },
    floatingButtonEnabled: { type: Boolean, default: true },
    showOnHomepageOnly: { type: Boolean, default: true },
    agentName: { type: String, default: "Jahid AI Assistant" },
    agentRole: { type: String, default: "Personal Portfolio AI Agent" },
    description: {
      type: String,
      default:
        "Personal AI assistant representing MD Jahid Hossain — Full-Stack Developer & Backend-Focused MERN Engineer.",
    },
    avatarStyle: {
      type: String,
      enum: ["orb", "bot", "sparkles", "initials"],
      default: "orb",
    },
    avatarUrl: { type: String, default: "" },
    welcomeMessage: {
      type: String,
      default:
        "Hi! I'm Jahid AI, the personal AI assistant of MD Jahid Hossain. Ask me about his technical skills, education, development expertise, or portfolio projects!",
    },
    availabilityStatus: {
      type: String,
      enum: ["online", "busy", "offline"],
      default: "online",
    },
    availabilityLabel: { type: String, default: "Available for Inquiries" },
    suggestedQuestions: {
      type: [String],
      default: [
        "Who is MD Jahid Hossain?",
        "What technologies does Jahid use?",
        "Tell me about his projects.",
        "What is his education background?",
        "What development services does he offer?",
        "How can I contact or hire him?",
      ],
    },
    provider: {
      type: String,
      enum: ["gemini", "groq", "openrouter"],
      default: "gemini",
    },
    modelId: { type: String, default: "gemini-4-hydrogen" },
    systemInstructions: {
      type: String,
      default:
        "Represent MD Jahid Hossain professionally. Answer questions about his personal profile, education, technical skills, development expertise, portfolio projects, and professional interests using only verified information. Do not invent facts or provide information about unrelated companies or businesses.",
    },
    maxResponseLength: { type: Number, default: 750 },
    maxHistoryMessages: { type: Number, default: 10 },
    rateLimitPerMinute: { type: Number, default: 12 },
    requestTimeoutMs: { type: Number, default: 15000 },
    fallbackMessage: {
      type: String,
      default:
        "Live AI responses are temporarily unavailable right now. Feel free to explore MD Jahid Hossain's projects, skills, and education across the portfolio, or send a message via the Contact page.",
    },
    quotaExceededMessage: {
      type: String,
      default:
        "Jahid AI has reached its free-tier request limit for the moment. Please try again shortly or reach out directly through the Contact page.",
    },
    retentionDays: { type: Number, default: 30 },
  },
  { timestamps: true }
);

export const AiAgentSettingsModel =
  mongoose.models.AiAgentSettings ||
  mongoose.model("AiAgentSettings", aiAgentSettingsSchema);
