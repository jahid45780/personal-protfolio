import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createSocialLink,
  deleteSocialLink,
  listSocialLinks,
  updateSocialLink,
} from "./socialLink.service.js";

export const listSocialLinksController = catchAsync(async (req: Request, res: Response) => {
  const result = await listSocialLinks(Boolean(req.admin) || req.query.all === "true");
  res.status(200).json(new ApiResponse(200, result.items, "Social links fetched"));
});

export const createSocialLinkController = catchAsync(async (req: Request, res: Response) => {
  const item = await createSocialLink(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, item, "Social link added"));
});

export const updateSocialLinkController = catchAsync(async (req: Request, res: Response) => {
  const item = await updateSocialLink(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Social link updated"));
});

export const deleteSocialLinkController = catchAsync(async (req: Request, res: Response) => {
  await deleteSocialLink(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Social link deleted"));
});
