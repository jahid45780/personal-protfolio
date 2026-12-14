import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  discardSiteSettingsDraft,
  getAdminSiteSettings,
  getSiteSettings,
  publishSiteSettings,
  restoreSiteSettingsSnapshot,
  saveSiteSettingsDraft,
  updateSiteSettings,
} from "./siteSettings.service.js";

function hasValidAdminBearer(req: Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub?: string; role?: string };
    return Boolean(decoded?.sub && (decoded.role === "admin" || decoded.role === "superadmin"));
  } catch {
    return false;
  }
}

export const getSiteSettingsController = catchAsync(async (req: Request, res: Response) => {
  const wantDraftPreview = req.query.preview === "draft" && hasValidAdminBearer(req);
  const settings = await getSiteSettings(wantDraftPreview);
  res.status(200).json(new ApiResponse(200, settings, "Site settings fetched"));
});

export const getAdminSiteSettingsController = catchAsync(async (_req: Request, res: Response) => {
  const data = await getAdminSiteSettings();
  res.status(200).json(new ApiResponse(200, data, "Admin CMS settings fetched"));
});

export const updateSiteSettingsController = catchAsync(async (req: Request, res: Response) => {
  const settings = await updateSiteSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, settings, "Site settings updated"));
});

export const saveDraftController = catchAsync(async (req: Request, res: Response) => {
  const data = await saveSiteSettingsDraft(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "CMS draft saved"));
});

export const publishSiteSettingsController = catchAsync(async (req: Request, res: Response) => {
  const data = await publishSiteSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "CMS changes published live"));
});

export const discardDraftController = catchAsync(async (req: Request, res: Response) => {
  const data = await discardSiteSettingsDraft(req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "CMS draft discarded"));
});

export const restoreSnapshotController = catchAsync(async (req: Request, res: Response) => {
  const data = await restoreSiteSettingsSnapshot(String(req.params.snapshotId), req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "Previous CMS snapshot restored"));
});
