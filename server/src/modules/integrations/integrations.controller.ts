import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as integrationsService from "./integrations.service.js";

export const getPublicIntegrations = catchAsync(async (_req: Request, res: Response) => {
  const data = await integrationsService.getPublicIntegrations();
  res.status(200).json(new ApiResponse(200, data, "Public tracking config fetched"));
});

export const getAdminIntegrations = catchAsync(async (_req: Request, res: Response) => {
  const data = await integrationsService.getAdminIntegrations();
  res.status(200).json(new ApiResponse(200, data, "Admin integrations config fetched"));
});

export const updateIntegrations = catchAsync(async (req: Request, res: Response) => {
  const data = await integrationsService.updateIntegrations(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "Integrations updated"));
});

export const testIntegration = catchAsync(async (req: Request, res: Response) => {
  const result = await integrationsService.testIntegration(req.body.provider, req.admin?.email);
  res.status(200).json(new ApiResponse(200, result, "Integration check completed"));
});
