import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as appearanceService from "./appearance.service.js";

export const getAppearance = catchAsync(async (_req: Request, res: Response) => {
  const data = await appearanceService.getAppearanceConfig();
  res.status(200).json(new ApiResponse(200, data, "Appearance settings fetched"));
});

export const updateAppearance = catchAsync(async (req: Request, res: Response) => {
  const data = await appearanceService.updateAppearanceConfig(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "Appearance settings updated"));
});
