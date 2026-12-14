import mongoose, { Schema } from "mongoose";

const skillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, trim: true, maxlength: 80, index: true },
    group: {
      type: String,
      enum: ["technical", "business"],
      default: "technical",
      index: true,
    },
    description: { type: String, default: "", trim: true, maxlength: 240 },
    level: { type: Number, default: 85, min: 0, max: 100 },
    icon: { type: String, default: "Code2" },
    color: { type: String, default: "text-blue-400" },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

skillSchema.index({ name: "text", category: "text", description: "text" });

export const SkillModel = mongoose.models.Skill || mongoose.model("Skill", skillSchema);
