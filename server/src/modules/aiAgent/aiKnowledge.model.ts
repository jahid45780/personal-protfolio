import mongoose, { Schema } from "mongoose";

const aiKnowledgeSchema = new Schema(
  {
    category: {
      type: String,
      enum: [
        "profile",
        "skills",
        "project",
        "business",
        "service",
        "experience",
        "goal",
        "faq",
      ],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    priority: { type: Number, default: 5 },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const AiKnowledgeModel =
  mongoose.models.AiKnowledge ||
  mongoose.model("AiKnowledge", aiKnowledgeSchema);
