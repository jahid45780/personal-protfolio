import mongoose, { Schema } from "mongoose";

const blogCategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: "", trim: true, maxlength: 300 },
    imageUrl: { type: String, default: "", trim: true },
    color: { type: String, default: "#6366f1", trim: true, maxlength: 30 },
    enabled: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const BlogCategoryModel =
  mongoose.models.BlogCategory || mongoose.model("BlogCategory", blogCategorySchema);
