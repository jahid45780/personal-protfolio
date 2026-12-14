import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createExperience,
  deleteExperience,
  listExperiences,
  reorderExperiences,
  updateExperience,
} from "./experience.service.js";

export const listExperiencesController = catchAsync(async (_req: Request, res: Response) => {
  const result = await listExperiences(false);
  res.status(200).json(new ApiResponse(200, result.items, "Experiences fetched"));
});

export const listAdminExperiencesController = catchAsync(async (_req: Request, res: Response) => {
  const result = await listExperiences(true);
  res.status(200).json(new ApiResponse(200, result.items, "Admin experiences fetched"));
});

export const createExperienceController = catchAsync(async (req: Request, res: Response) => {
  const item = await createExperience(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, item, "Experience added"));
});

export const updateExperienceController = catchAsync(async (req: Request, res: Response) => {
  const item = await updateExperience(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Experience updated"));
});

export const deleteExperienceController = catchAsync(async (req: Request, res: Response) => {
  await deleteExperience(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Experience deleted"));
});

export const reorderExperiencesController = catchAsync(async (req: Request, res: Response) => {
  await reorderExperiences(req.body.orderedIds, req.admin?.email);
  res.status(200).json(new ApiResponse(200, { reordered: true }, "Experiences reordered"));
});
