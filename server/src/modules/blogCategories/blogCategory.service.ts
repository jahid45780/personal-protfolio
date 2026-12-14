import { isMongoConnected } from "../../config/database.js";
import { SEED_BLOG_CATEGORIES } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { BlogPostModel } from "../blog/blog.model.js";
import { blogRepo } from "../blog/blog.service.js";
import { BlogCategoryModel } from "./blogCategory.model.js";

export const blogCategoryRepo = new Repository<Record<string, unknown>>(
  BlogCategoryModel,
  "blog_categories",
  SEED_BLOG_CATEGORIES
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
    .slice(0, 100);
}

export async function listBlogCategories(query: {
  includeDisabled?: boolean;
  search?: string;
}) {
  const filter: Record<string, unknown> = {};
  if (!query.includeDisabled) {
    filter.enabled = true;
  }
  return blogCategoryRepo.findAll({
    page: 1,
    limit: 100,
    search: query.search,
    searchFields: ["name", "slug", "description"],
    filter,
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createBlogCategory(
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const name = String(payload.name || "").trim();
  const baseSlug = makeSlug(String(payload.slug || name || "category"));

  const all = await blogCategoryRepo.findAll({ limit: 100 });
  const duplicateName = all.items.find(
    (c) => String(c.name || "").toLowerCase() === name.toLowerCase()
  );
  if (duplicateName) {
    throw new ApiError(409, `Category "${name}" already exists`);
  }

  const slugExists = all.items.some((c) => String(c.slug) === baseSlug);
  const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const maxOrder = all.items.reduce(
    (acc, item) => Math.max(acc, Number(item.order || 0)),
    0
  );

  const created = await blogCategoryRepo.create({
    ...payload,
    name,
    slug,
    order: payload.order !== undefined ? Number(payload.order) : maxOrder + 1,
  });

  await recordActivity("Created Blog Category", "Blog", actorEmail, name);
  return created;
}

export async function updateBlogCategory(
  id: string,
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const existing = await blogCategoryRepo.findById(id);
  if (!existing) throw new ApiError(404, "Blog category not found");

  const nextPayload: Record<string, unknown> = { ...payload };
  if (payload.name !== undefined) {
    const newName = String(payload.name).trim();
    const all = await blogCategoryRepo.findAll({ limit: 100 });
    const clash = all.items.find(
      (c) => c._id !== id && String(c.name || "").toLowerCase() === newName.toLowerCase()
    );
    if (clash) {
      throw new ApiError(409, `Category "${newName}" already exists`);
    }
    nextPayload.name = newName;
    if (!payload.slug) {
      nextPayload.slug = makeSlug(newName);
    }
  } else if (payload.slug) {
    nextPayload.slug = makeSlug(String(payload.slug));
  }

  const updated = await blogCategoryRepo.updateById(id, nextPayload);
  if (!updated) throw new ApiError(404, "Blog category not found");

  // Keep existing blog posts aligned if category name changed
  if (payload.name && String(existing.name) !== String(updated.name)) {
    const oldName = String(existing.name);
    const newName = String(updated.name);
    if (isMongoConnected()) {
      await BlogPostModel.updateMany({ category: oldName }, { $set: { category: newName } });
    } else {
      const posts = await blogRepo.findAll({ limit: 100, filter: { category: oldName } });
      await Promise.all(
        posts.items.map((p) => blogRepo.updateById(p._id, { category: newName }))
      );
    }
  }

  await recordActivity("Updated Blog Category", "Blog", actorEmail, String(updated.name));
  return updated;
}

export async function deleteBlogCategory(
  id: string,
  actorEmail?: string,
  reassignTo?: string
) {
  const existing = await blogCategoryRepo.findById(id);
  if (!existing) throw new ApiError(404, "Blog category not found");

  const deletedName = String(existing.name);
  await blogCategoryRepo.deleteById(id);

  const fallbackCategory = reassignTo?.trim() || "General";
  let reassignedPosts = 0;

  if (isMongoConnected()) {
    const res = await BlogPostModel.updateMany(
      { category: deletedName },
      { $set: { category: fallbackCategory } }
    );
    reassignedPosts = res.modifiedCount || 0;
  } else {
    const posts = await blogRepo.findAll({ limit: 100, filter: { category: deletedName } });
    await Promise.all(
      posts.items.map((p) => blogRepo.updateById(p._id, { category: fallbackCategory }))
    );
    reassignedPosts = posts.items.length;
  }

  await recordActivity(
    "Deleted Blog Category",
    "Blog",
    actorEmail,
    `${deletedName} (${reassignedPosts} posts reassigned)`
  );

  return { deleted: true, reassignedPosts, fallbackCategory };
}

export async function reorderBlogCategories(orderedIds: string[], actorEmail?: string) {
  await Promise.all(
    orderedIds.map((id, idx) => blogCategoryRepo.updateById(id, { order: idx + 1 }))
  );
  await recordActivity(
    "Reordered Blog Categories",
    "Blog",
    actorEmail,
    `${orderedIds.length} items`
  );
}
