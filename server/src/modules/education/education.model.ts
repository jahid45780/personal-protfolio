import mongoose, { Schema } from "mongoose";

const educationSchema = new Schema(
  {
    degree: { type: String, required: true, trim: true, maxlength: 160 },
    school: { type: String, required: true, trim: true, maxlength: 160 },
    period: { type: String, default: "", trim: true, maxlength: 80 },
    mascot: { type: String, default: "EDU", trim: true, maxlength: 12 },
    achievements: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const EducationModel =
  mongoose.models.Education || mongoose.model("Education", educationSchema);
