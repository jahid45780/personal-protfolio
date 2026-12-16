import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as navigationService from "./navigation.service.js";

export const getPublicNavigation = catchAsync(async (_req: Request, res: Response) => {
  const data = await navigationService.getPublicNavigation();
  res.status(200).json(new ApiResponse(200, data, "Navigation settings fetched"));
});

export const getAdminNavigation = catchAsync(async (_req: Request, res: Response) => {
  const data = await navigationService.getAdminNavigation();
  res.status(200).json(new ApiResponse(200, data, "Admin navigation settings fetched"));
});

export const updateNavigationSettings = catchAsync(async (req: Request, res: Response) => {
  const data = await navigationService.updateNavigationSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "Navigation settings updated"));
});

export const addMobileNavItem = catchAsync(async (req: Request, res: Response) => {
  const data = await navigationService.addMobileNavItem(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, data, "Mobile navigation item added"));
});

export const updateMobileNavItem = catchAsync(async (req: Request, res: Response) => {
  const data = await navigationService.updateMobileNavItem(
    String(req.params.id),
    req.body,
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, data, "Mobile navigation item updated"));
});

export const deleteMobileNavItem = catchAsync(async (req: Request, res: Response) => {
  const data = await navigationService.deleteMobileNavItem(
    String(req.params.id),
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, data, "Mobile navigation item deleted"));
});

export const reorderMobileNavItems = catchAsync(async (req: Request, res: Response) => {
  const data = await navigationService.reorderMobileNavItems(
    req.body.orderedIds,
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, data, "Mobile navigation items reordered"));
});
