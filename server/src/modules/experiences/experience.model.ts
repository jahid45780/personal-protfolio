import mongoose, { Schema } from "mongoose";

const experienceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    websiteUrl: { type: String, default: "", trim: true, maxlength: 300 },
    employmentType: { type: String, default: "Full-time", trim: true, maxlength: 60 },
    startDate: { type: String, default: "", trim: true, maxlength: 40 },
    endDate: { type: String, default: "", trim: true, maxlength: 40 },
    period: { type: String, default: "", trim: true, maxlength: 80 },
    location: { type: String, default: "", trim: true, maxlength: 120 },
    roleCategory: {
      type: String,
      enum: ["technical", "business", "hybrid"],
      default: "hybrid",
    },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    responsibilities: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    businessImpact: { type: String, default: "", trim: true, maxlength: 1000 },
    icon: { type: String, default: "Network" },
    order: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ExperienceModel =
  mongoose.models.Experience || mongoose.model("Experience", experienceSchema);
