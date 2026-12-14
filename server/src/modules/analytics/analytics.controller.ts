import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { getAnalyticsSummary, trackPageView } from "./analytics.service.js";

export const trackViewController = catchAsync(async (req: Request, res: Response) => {
  const { route } = req.body as { route: string };
  const data = await trackPageView(route || "/");
  res.status(200).json(new ApiResponse(200, data, "View recorded"));
});

export const getSummaryController = catchAsync(async (_req: Request, res: Response) => {
  const summary = await getAnalyticsSummary();
  res.status(200).json(new ApiResponse(200, summary, "Analytics summary fetched"));
});
