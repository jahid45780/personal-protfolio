import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createEducation,
  deleteEducation,
  listEducation,
  updateEducation,
} from "./education.service.js";

export const listEducationController = catchAsync(async (req: Request, res: Response) => {
  const result = await listEducation(Boolean(req.admin) || req.query.all === "true");
  res.status(200).json(new ApiResponse(200, result.items, "Education fetched"));
});

export const createEducationController = catchAsync(async (req: Request, res: Response) => {
  const item = await createEducation(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, item, "Education added"));
});

export const updateEducationController = catchAsync(async (req: Request, res: Response) => {
  const item = await updateEducation(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Education updated"));
});

export const deleteEducationController = catchAsync(async (req: Request, res: Response) => {
  await deleteEducation(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Education deleted"));
});
