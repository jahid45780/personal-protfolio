import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../utils/sanitize.js";

const blogVideoCreateSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid video URL")
    .optional()
    .default(""),
  provider: z
    .enum(["upload", "mp4", "youtube", "vimeo", "external"])
    .optional()
    .default("upload"),
  thumbnailUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid video thumbnail URL")
    .optional()
    .default(""),
  duration: z.string().trim().max(40).optional().default(""),
  captionsUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid captions URL")
    .optional()
    .default(""),
  captionsText: z.string().trim().max(15000).optional().default(""),
});

const blogVideoUpdateSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid video URL")
    .optional(),
  provider: z.enum(["upload", "mp4", "youtube", "vimeo", "external"]).optional(),
  thumbnailUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid video thumbnail URL")
    .optional(),
  duration: z.string().trim().max(40).optional(),
  captionsUrl: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid captions URL")
    .optional(),
  captionsText: z.string().trim().max(15000).optional(),
});

const blogGalleryImageSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Gallery image URL is required")
    .refine(isSafeHttpOrRelativeUrl, "Invalid gallery image URL"),
  caption: z.string().trim().max(300).optional().default(""),
});

const createBaseBlogSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(2).max(220).optional(),
  contentType: z.enum(["article", "video", "photo"]).default("article"),
  excerpt: z.string().trim().min(4).max(800),
  content: z.string().trim().optional().default(""),
  category: z.string().trim().min(2).max(80).default("Technology"),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
  featuredImage: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
    .optional()
    .default(""),
  featured: z.boolean().optional().default(false),
  order: z.coerce.number().int().min(0).optional().default(0),
  video: blogVideoCreateSchema.optional(),
  galleryLayout: z.enum(["grid", "masonry", "carousel"]).optional().default("grid"),
  galleryImages: z.array(blogGalleryImageSchema).max(40).optional().default([]),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(300).optional().default(""),
  status: z.enum(["draft", "published", "scheduled"]).default("published"),
  readTime: z.string().trim().max(40).optional(),
  publishedAt: z.string().optional(),
});

export const createBlogSchema = createBaseBlogSchema.superRefine((data, ctx) => {
  if (data.contentType === "article" && (!data.content || data.content.trim().length < 10)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["content"],
      message: "Article content must be at least 10 characters.",
    });
  }
  if (data.contentType === "video" && !data.video?.url?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["video", "url"],
      message: "Please upload a video file or provide a valid video URL.",
    });
  }
  if (
    data.contentType === "photo" &&
    (!data.galleryImages || data.galleryImages.length === 0) &&
    !data.featuredImage?.trim()
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["galleryImages"],
      message: "Please add at least one photo to the photo post.",
    });
  }
});

// Important: no .default() on updateBlogSchema fields so PATCH preserves untouched fields
export const updateBlogSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: z.string().trim().min(2).max(220).optional(),
  contentType: z.enum(["article", "video", "photo"]).optional(),
  excerpt: z.string().trim().min(4).max(800).optional(),
  content: z.string().trim().optional(),
  category: z.string().trim().min(2).max(80).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).optional(),
  featuredImage: z
    .string()
    .trim()
    .refine(isSafeHttpOrRelativeUrl, "Invalid URL")
    .optional(),
  featured: z.boolean().optional(),
  order: z.coerce.number().int().min(0).optional(),
  video: blogVideoUpdateSchema.optional(),
  galleryLayout: z.enum(["grid", "masonry", "carousel"]).optional(),
  galleryImages: z.array(blogGalleryImageSchema).max(40).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(300).optional(),
  status: z.enum(["draft", "published", "scheduled"]).optional(),
  readTime: z.string().trim().max(40).optional(),
  publishedAt: z.string().optional(),
});

export const reorderBlogSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
