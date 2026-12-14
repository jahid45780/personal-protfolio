import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createBlogCategory,
  deleteBlogCategory,
  listBlogCategories,
  reorderBlogCategories,
  updateBlogCategory,
} from "./blogCategory.service.js";

export const listPublicBlogCategoriesController = catchAsync(
  async (req: Request, res: Response) => {
    const result = await listBlogCategories({
      includeDisabled: false,
      search: req.query.search as string,
    });
    res.status(200).json(new ApiResponse(200, result.items, "Blog categories fetched"));
  }
);

export const listAdminBlogCategoriesController = catchAsync(
  async (req: Request, res: Response) => {
    const result = await listBlogCategories({
      includeDisabled: true,
      search: req.query.search as string,
    });
    res.status(200).json(new ApiResponse(200, result.items, "Admin blog categories fetched"));
  }
);

export const createBlogCategoryController = catchAsync(
  async (req: Request, res: Response) => {
    const category = await createBlogCategory(req.body, req.admin?.email);
    res.status(201).json(new ApiResponse(201, category, "Blog category created"));
  }
);

export const updateBlogCategoryController = catchAsync(
  async (req: Request, res: Response) => {
    const category = await updateBlogCategory(
      String(req.params.id),
      req.body,
      req.admin?.email
    );
    res.status(200).json(new ApiResponse(200, category, "Blog category updated"));
  }
);

export const deleteBlogCategoryController = catchAsync(
  async (req: Request, res: Response) => {
    const result = await deleteBlogCategory(
      String(req.params.id),
      req.admin?.email,
      req.query.reassignTo as string | undefined
    );
    res.status(200).json(new ApiResponse(200, result, "Blog category deleted"));
  }
);

export const reorderBlogCategoriesController = catchAsync(
  async (req: Request, res: Response) => {
    await reorderBlogCategories(req.body.orderedIds, req.admin?.email);
    res.status(200).json(new ApiResponse(200, { reordered: true }, "Blog categories reordered"));
  }
);
