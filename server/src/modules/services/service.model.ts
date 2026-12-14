import mongoose, { Schema } from "mongoose";

const serviceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    icon: { type: String, default: "Layers" },
    features: { type: [String], default: [] },
    timeline: { type: String, default: "", trim: true, maxlength: 80 },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const ServiceModel =
  mongoose.models.Service || mongoose.model("Service", serviceSchema);
