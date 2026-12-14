import mongoose, { Schema } from "mongoose";

const blogVideoSchema = new Schema(
  {
    url: { type: String, default: "", trim: true },
    provider: {
      type: String,
      enum: ["upload", "mp4", "youtube", "vimeo", "external"],
      default: "upload",
    },
    thumbnailUrl: { type: String, default: "", trim: true },
    duration: { type: String, default: "", trim: true, maxlength: 40 },
    captionsUrl: { type: String, default: "", trim: true },
    captionsText: { type: String, default: "", maxlength: 15000 },
  },
  { _id: false }
);

const blogGalleryImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, default: "", trim: true, maxlength: 300 },
  },
  { _id: false }
);

const blogPostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    contentType: {
      type: String,
      enum: ["article", "video", "photo"],
      default: "article",
      index: true,
    },
    excerpt: { type: String, required: true, trim: true, maxlength: 800 },
    content: { type: String, default: "" },
    category: { type: String, default: "Technology", trim: true, index: true },
    tags: { type: [String], default: [] },
    featuredImage: { type: String, default: "" },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
    views: { type: Number, default: 0 },
    video: { type: blogVideoSchema, default: () => ({}) },
    galleryLayout: {
      type: String,
      enum: ["grid", "masonry", "carousel"],
      default: "grid",
    },
    galleryImages: { type: [blogGalleryImageSchema], default: [] },
    seoTitle: { type: String, default: "", maxlength: 160 },
    seoDescription: { type: String, default: "", maxlength: 300 },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "published",
      index: true,
    },
    readTime: { type: String, default: "3 min read" },
    publishedAt: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: true }
);

blogPostSchema.index({ title: "text", excerpt: "text", content: "text", tags: "text" });

export const BlogPostModel =
  mongoose.models.BlogPost || mongoose.model("BlogPost", blogPostSchema);
