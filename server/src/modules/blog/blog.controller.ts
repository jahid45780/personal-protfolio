import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createBlogPost,
  deleteBlogPost,
  getBlogBySlugOrId,
  incrementBlogView,
  listBlogPosts,
  reorderBlogPosts,
  updateBlogPost,
} from "./blog.service.js";

export const listPublicBlogController = catchAsync(async (req: Request, res: Response) => {
  const result = await listBlogPosts({
    page: req.query.page as string,
    limit: req.query.limit as string,
    category: req.query.category as string,
    contentType: req.query.contentType as string,
    featured: req.query.featured as string,
    search: req.query.search as string,
    sort: req.query.sort as string,
    includeDrafts: Boolean(req.admin),
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Blog posts fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const listAdminBlogController = catchAsync(async (req: Request, res: Response) => {
  const result = await listBlogPosts({
    page: req.query.page as string,
    limit: req.query.limit as string,
    category: req.query.category as string,
    contentType: req.query.contentType as string,
    featured: req.query.featured as string,
    status: req.query.status as string,
    search: req.query.search as string,
    sort: req.query.sort as string,
    includeDrafts: true,
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Blog posts fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const getBlogController = catchAsync(async (req: Request, res: Response) => {
  const post = await getBlogBySlugOrId(String(req.params.slug), Boolean(req.admin));
  res.status(200).json(new ApiResponse(200, post, "Blog post fetched"));
});

export const incrementBlogViewController = catchAsync(async (req: Request, res: Response) => {
  const result = await incrementBlogView(String(req.params.slug));
  res.status(200).json(new ApiResponse(200, result, "Blog view recorded"));
});

export const createBlogController = catchAsync(async (req: Request, res: Response) => {
  const post = await createBlogPost(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, post, "Blog post created"));
});

export const updateBlogController = catchAsync(async (req: Request, res: Response) => {
  const post = await updateBlogPost(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, post, "Blog post updated"));
});

export const reorderBlogController = catchAsync(async (req: Request, res: Response) => {
  await reorderBlogPosts(req.body.orderedIds, req.admin?.email);
  res.status(200).json(new ApiResponse(200, { reordered: true }, "Blog posts reordered"));
});

export const deleteBlogController = catchAsync(async (req: Request, res: Response) => {
  await deleteBlogPost(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Blog post deleted"));
});
