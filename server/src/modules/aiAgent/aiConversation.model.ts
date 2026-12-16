import mongoose, { Schema } from "mongoose";

const aiConversationMessageSchema = new Schema(
  {
    id: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    timestamp: { type: String, required: true },
    usedFallback: { type: Boolean, default: false },
    providerStatus: { type: String, default: "ok" },
  },
  { _id: false }
);

const aiConversationSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    lastQuestion: { type: String, default: "" },
    summary: { type: String, default: "" },
    messageCount: { type: Number, default: 0 },
    provider: { type: String, default: "gemini" },
    modelId: { type: String, default: "gemini-4-hydrogen" },
    messages: { type: [aiConversationMessageSchema], default: [] },
    expiresAt: { type: Date, index: true },
  },
  { timestamps: true }
);

export const AiConversationModel =
  mongoose.models.AiConversation ||
  mongoose.model("AiConversation", aiConversationSchema);
