import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as responsiveService from "./responsiveSettings.service.js";

export const getResponsiveSettings = catchAsync(async (_req: Request, res: Response) => {
  const data = await responsiveService.getResponsiveSettings();
  res.status(200).json(new ApiResponse(200, data, "Responsive settings fetched"));
});

export const updateResponsiveSettings = catchAsync(async (req: Request, res: Response) => {
  const data = await responsiveService.updateResponsiveSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "Responsive settings updated"));
});
