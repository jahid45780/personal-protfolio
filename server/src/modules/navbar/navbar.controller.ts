import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import * as navbarService from "./navbar.service.js";

export const getPublicNavbar = catchAsync(async (_req: Request, res: Response) => {
  const data = await navbarService.getPublicNavbar();
  res.status(200).json(new ApiResponse(200, data, "Navbar fetched"));
});

export const getAdminNavbar = catchAsync(async (_req: Request, res: Response) => {
  const data = await navbarService.getAdminNavbar();
  res.status(200).json(new ApiResponse(200, data, "Admin navbar fetched"));
});

export const updateNavbarSettings = catchAsync(async (req: Request, res: Response) => {
  const updated = await navbarService.updateNavbarSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, updated, "Navbar settings updated"));
});

export const addNavLink = catchAsync(async (req: Request, res: Response) => {
  const result = await navbarService.addNavLink(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, result, "Navigation link added"));
});

export const updateNavLink = catchAsync(async (req: Request, res: Response) => {
  const result = await navbarService.updateNavLink(
    String(req.params.id),
    req.body,
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, result, "Navigation link updated"));
});

export const deleteNavLink = catchAsync(async (req: Request, res: Response) => {
  const updated = await navbarService.deleteNavLink(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, updated, "Navigation link deleted"));
});

export const reorderNavLinks = catchAsync(async (req: Request, res: Response) => {
  const updated = await navbarService.reorderNavLinks(req.body.orderedIds, req.admin?.email);
  res.status(200).json(new ApiResponse(200, updated, "Navigation links reordered"));
});
