import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as loadingScreenService from "./loadingScreen.service.js";

export const getPublicLoadingScreen = catchAsync(async (_req: Request, res: Response) => {
  const data = await loadingScreenService.getLoadingScreenConfig();
  res.status(200).json(new ApiResponse(200, data, "Loading screen config fetched"));
});

export const updateLoadingScreen = catchAsync(async (req: Request, res: Response) => {
  const data = await loadingScreenService.updateLoadingScreenConfig(
    req.body,
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, data, "Loading screen config updated"));
});
