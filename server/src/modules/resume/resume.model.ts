import mongoose, { Schema } from "mongoose";

const resumeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    fileUrl: { type: String, required: true, trim: true },
    fileName: { type: String, default: "Resume.pdf" },
    isVisible: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ResumeModel =
  mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
