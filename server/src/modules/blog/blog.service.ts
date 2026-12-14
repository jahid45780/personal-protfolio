import { isMongoConnected } from "../../config/database.js";
import { SEED_BLOG_POSTS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { BlogPostModel } from "./blog.model.js";

export const blogRepo = new Repository<Record<string, unknown>>(
  BlogPostModel,
  "blog",
  SEED_BLOG_POSTS
);

function makeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function detectVideoProvider(url: string): "upload" | "mp4" | "youtube" | "vimeo" | "external" {
  const clean = url.trim().toLowerCase();
  if (!clean) return "upload";
  if (clean.startsWith("/uploads/")) return "upload";
  if (clean.includes("youtube.com") || clean.includes("youtu.be")) return "youtube";
  if (clean.includes("vimeo.com")) return "vimeo";
  if (clean.endsWith(".mp4") || clean.endsWith(".webm") || clean.endsWith(".mov")) return "mp4";
  return "external";
}

function normalizePost<T extends Record<string, unknown>>(post: T): T {
  const videoObj =
    post.video && typeof post.video === "object"
      ? (post.video as Record<string, unknown>)
      : {};
  const galleryImages = Array.isArray(post.galleryImages) ? post.galleryImages : [];

  return {
    ...post,
    contentType: (post.contentType as string) || "article",
    featured: Boolean(post.featured),
    order: Number(post.order || 0),
    views: Number(post.views || 0),
    galleryLayout: (post.galleryLayout as string) || "grid",
    galleryImages,
    video: {
      url: String(videoObj.url || ""),
      provider:
        (videoObj.provider as string) || detectVideoProvider(String(videoObj.url || "")),
      thumbnailUrl: String(videoObj.thumbnailUrl || ""),
      duration: String(videoObj.duration || ""),
      captionsUrl: String(videoObj.captionsUrl || ""),
      captionsText: String(videoObj.captionsText || ""),
    },
  };
}

export async function listBlogPosts(query: {
  page?: string;
  limit?: string;
  category?: string;
  contentType?: string;
  featured?: string;
  status?: string;
  search?: string;
  sort?: string;
  includeDrafts?: boolean;
}) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit || 50)));
  const filter: Record<string, unknown> = {};

  if (!query.includeDrafts) {
    filter.status = "published";
  } else if (query.status && query.status !== "all") {
    filter.status = query.status;
  }

  // Fetch matching status/search set then apply backward-compatible contentType, category & sort
  const allResult = await blogRepo.findAll({
    page: 1,
    limit: 100,
    search: query.search,
    searchFields: ["title", "excerpt", "content", "tags", "category"],
    filter,
    sortBy: "publishedAt",
    sortOrder: "desc",
  });

  let items = allResult.items.map((item) => normalizePost(item));

  if (query.category && query.category !== "all") {
    const target = query.category.trim().toLowerCase();
    items = items.filter((p) => {
      const cat = String(p.category || "").trim().toLowerCase();
      const catSlug = makeSlug(cat);
      return cat === target || catSlug === target;
    });
  }

  if (query.contentType && query.contentType !== "all") {
    items = items.filter((p) => String(p.contentType) === query.contentType);
  }

  if (query.featured === "true") {
    items = items.filter((p) => Boolean(p.featured));
  }

  const sortMode = query.sort || "newest";
  items.sort((a, b) => {
    if (sortMode === "oldest") {
      return String(a.publishedAt || a.createdAt || "").localeCompare(
        String(b.publishedAt || b.createdAt || "")
      );
    }
    if (sortMode === "order") {
      const diff = Number(a.order || 0) - Number(b.order || 0);
      if (diff !== 0) return diff;
    }
    if (sortMode === "views") {
      const diff = Number(b.views || 0) - Number(a.views || 0);
      if (diff !== 0) return diff;
    }
    // Default newest first
    return String(b.publishedAt || b.createdAt || "").localeCompare(
      String(a.publishedAt || a.createdAt || "")
    );
  });

  const total = items.length;
  const paged = items.slice((page - 1) * limit, page * limit);

  return {
    items: paged,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getBlogBySlugOrId(slugOrId: string, includeDrafts = false) {
  const bySlug = await blogRepo.findOne({ slug: slugOrId.toLowerCase() });
  const post = bySlug || (await blogRepo.findById(slugOrId));
  if (!post) throw new ApiError(404, "Blog post not found");
  if (!includeDrafts && post.status !== "published") {
    throw new ApiError(404, "Blog post not found");
  }
  return normalizePost(post);
}

export async function incrementBlogView(slugOrId: string) {
  const bySlug = await blogRepo.findOne({ slug: slugOrId.toLowerCase() });
  const post = bySlug || (await blogRepo.findById(slugOrId));
  if (!post || post.status !== "published") {
    throw new ApiError(404, "Blog post not found");
  }

  if (isMongoConnected()) {
    const updated = await BlogPostModel.findByIdAndUpdate(
      post._id,
      { $inc: { views: 1 } },
      { new: true }
    ).lean();
    const views = Number((updated as { views?: number } | null)?.views || Number(post.views || 0) + 1);
    return { views };
  }

  const nextViews = Number(post.views || 0) + 1;
  await blogRepo.updateById(post._id, { views: nextViews });
  return { views: nextViews };
}

export async function createBlogPost(payload: Record<string, unknown>, actorEmail?: string) {
  const baseSlug = makeSlug(String(payload.slug || payload.title || "post")) || "post";
  const existing = await blogRepo.findOne({ slug: baseSlug });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const contentType = String(payload.contentType || "article");
  const words = String(payload.content || payload.excerpt || "").trim().split(/\s+/).length;
  const computedReadTime =
    contentType === "video"
      ? String((payload.video as { duration?: string } | undefined)?.duration || "Video")
      : contentType === "photo"
        ? `${Array.isArray(payload.galleryImages) ? payload.galleryImages.length : 1} photos`
        : `${Math.max(1, Math.ceil(words / 200))} min read`;

  const videoPayload =
    payload.video && typeof payload.video === "object"
      ? {
          ...(payload.video as Record<string, unknown>),
          provider:
            (payload.video as { provider?: string }).provider ||
            detectVideoProvider(String((payload.video as { url?: string }).url || "")),
        }
      : undefined;

  const featuredImage =
    String(payload.featuredImage || "") ||
    (contentType === "video"
      ? String((payload.video as { thumbnailUrl?: string } | undefined)?.thumbnailUrl || "")
      : contentType === "photo" && Array.isArray(payload.galleryImages) && payload.galleryImages[0]
        ? String((payload.galleryImages[0] as { url?: string }).url || "")
        : "");

  const created = await blogRepo.create({
    ...payload,
    slug,
    contentType,
    featuredImage,
    featured: Boolean(payload.featured),
    order: Number(payload.order || 0),
    views: 0,
    ...(videoPayload ? { video: videoPayload } : {}),
    readTime: payload.readTime || computedReadTime,
    publishedAt: payload.publishedAt || new Date().toISOString(),
  });
  await recordActivity("Created Blog Post", "Blog", actorEmail, String(created.title));
  return normalizePost(created);
}

export async function updateBlogPost(
  id: string,
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const nextPayload = { ...payload };
  if (payload.slug) {
    nextPayload.slug = makeSlug(String(payload.slug));
  }
  if (payload.video && typeof payload.video === "object") {
    const v = payload.video as Record<string, unknown>;
    nextPayload.video = {
      ...v,
      provider: v.provider || detectVideoProvider(String(v.url || "")),
    };
  }
  const updated = await blogRepo.updateById(id, nextPayload);
  if (!updated) throw new ApiError(404, "Blog post not found");
  await recordActivity("Updated Blog Post", "Blog", actorEmail, String(updated.title));
  return normalizePost(updated);
}

export async function deleteBlogPost(id: string, actorEmail?: string) {
  const existing = await blogRepo.findById(id);
  if (!existing) throw new ApiError(404, "Blog post not found");
  await blogRepo.deleteById(id);
  await recordActivity("Deleted Blog Post", "Blog", actorEmail, String(existing.title));
}

export async function reorderBlogPosts(orderedIds: string[], actorEmail?: string) {
  await Promise.all(
    orderedIds.map((id, idx) => blogRepo.updateById(id, { order: idx + 1 }))
  );
  await recordActivity("Reordered Blog Posts", "Blog", actorEmail, `${orderedIds.length} items`);
}
