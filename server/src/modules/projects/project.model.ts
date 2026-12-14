import mongoose, { Schema } from "mongoose";

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    overview: { type: String, default: "", trim: true, maxlength: 2000 },
    businessProblem: { type: String, default: "", trim: true, maxlength: 1500 },
    proposedSolution: { type: String, default: "", trim: true, maxlength: 1500 },
    technicalArchitecture: { type: String, default: "", trim: true, maxlength: 1500 },
    businessValue: { type: String, default: "", trim: true, maxlength: 1000 },
    keyFeatures: { type: [String], default: [] },
    type: {
      type: String,
      enum: ["frontend", "backend", "fullstack"],
      default: "frontend",
      index: true,
    },
    tags: { type: [String], default: [] },
    api: { type: [String], default: [] },
    links: {
      github: { type: String, default: "" },
      githubServer: { type: String, default: "" },
      demo: { type: String, default: "" },
    },
    image: { type: String, default: "" },
    gallery: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text", overview: "text", tags: "text" });

export const ProjectModel =
  mongoose.models.Project || mongoose.model("Project", projectSchema);
