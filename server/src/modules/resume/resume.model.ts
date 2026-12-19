import mongoose, { Schema } from "mongoose";

const resumeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    fileUrl: { type: String, required: true, trim: true },
    fileName: { type: String, default: "Resume.pdf" },
    isVisible: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    pdf: { type: Schema.Types.Mixed, default: null },
    docx: { type: Schema.Types.Mixed, default: null },
    downloadPreference: { type: String, enum: ["pdf", "docx", "both"], default: "pdf" },
  },
  { timestamps: true }
);

export const ResumeModel =
  mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
